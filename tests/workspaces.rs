use app::models::User;
use laravel::db::{self, col};
use laravel::testing::prelude::*;

#[laravel::test]
async fn workspace_access_is_scoped_and_archive_is_recoverable(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let stranger = User::factory().create().await?;

    app.post("/workspaces")
        .acting_as(&owner)
        .json(json!({"name":"Recovery fixture"}))
        .await
        .assert_ok();
    let workspace_id = db::table("workspaces")
        .filter(col("name").eq("Recovery fixture"))
        .value::<u64>("id")
        .await?
        .expect("created workspace");
    let url = format!("/workspaces/{workspace_id}");
    let action = format!("{url}/actions");
    app.get(&url).acting_as(&stranger).await.assert_not_found();
    app.post(format!("{url}/select"))
        .acting_as(&stranger)
        .json(json!({}))
        .await
        .assert_not_found();
    app.post(&action)
        .acting_as(&stranger)
        .json(json!({"action":"rename","name":"wrong"}))
        .await
        .assert_not_found();

    app.post(&action)
        .acting_as(&owner)
        .json(json!({"action":"leave"}))
        .await
        .assert_ok();
    app.get(&url).acting_as(&owner).await.assert_not_found();
    app.post(&action)
        .acting_as(&stranger)
        .json(json!({"action":"restore"}))
        .await
        .assert_not_found();
    app.post(&action)
        .acting_as(&owner)
        .json(json!({"action":"restore"}))
        .await
        .assert_ok();
    app.assert_database_has(
        "workspace_memberships",
        json!({"workspace_id":workspace_id,"user_id":owner.id,"role":"owner"}),
    )
    .await;
    assert_eq!(db::table("outbox_events").count().await?, 3);
    Ok(())
}

#[laravel::test]
async fn invitation_is_email_bound_and_single_use(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let recipient = User::factory().create().await?;
    let stranger = User::factory().create().await?;
    let pending = User::factory().unverified().create().await?;
    app.post("/workspaces")
        .acting_as(&pending)
        .json(json!({"name":"Pending account"}))
        .await
        .assert_status(403);
    app.post("/workspaces")
        .acting_as(&owner)
        .json(json!({"name":"Invitation fixture"}))
        .await
        .assert_ok();
    let id = db::table("workspaces")
        .filter(col("name").eq("Invitation fixture"))
        .value::<u64>("id")
        .await?
        .expect("created workspace");
    let issued = app
        .post(format!("/workspaces/{id}/invitations"))
        .acting_as(&owner)
        .json(json!({"email": recipient.email}))
        .await;
    issued.assert_ok();
    let json = issued.json();
    let token = json["path"]
        .as_str()
        .expect("link")
        .split_once("#invite=")
        .expect("fragment")
        .1;
    let accept = "/workspaces/invitations/accept";
    app.post(accept)
        .acting_as(&stranger)
        .json(json!({"token":token}))
        .await
        .assert_not_found();
    app.post(accept)
        .acting_as(&recipient)
        .json(json!({"token":token}))
        .await
        .assert_ok();
    app.post(accept)
        .acting_as(&recipient)
        .json(json!({"token":token}))
        .await
        .assert_not_found();
    app.assert_database_has(
        "workspace_memberships",
        json!({"workspace_id":id,"user_id":recipient.id,"role":"member"}),
    )
    .await;
    Ok(())
}
