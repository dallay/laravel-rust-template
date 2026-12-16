//! Safe first-owner bootstrapping for deployments with invite-only registration.

use laravel::console::{Console, command};

use crate::identity::application::{self, Registration};
use crate::identity::domain::{Enrollment, valid_password_length};
use crate::identity::laravel_adapter::LaravelEnrollmentStore;

fn bootstrap_email(value: &str) -> bool {
    let email = value.trim();
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };
    !local.is_empty()
        && local.len() <= 64
        && email.len() <= 254
        && local
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || b".+_%-".contains(&c))
        && domain.contains('.')
        && domain.split('.').all(|label| {
            !label.is_empty()
                && label.len() <= 63
                && !label.starts_with('-')
                && !label.ends_with('-')
                && label.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-')
        })
}

#[command("identity:bootstrap")]
pub async fn bootstrap(console: &mut Console) -> laravel::Result<u8> {
    let name = console.ask("Owner name").required(true).await?;
    let email = console
        .ask("Owner email")
        .required(true)
        .validate(|value: &String| {
            if bootstrap_email(value) {
                Ok(())
            } else {
                Err("Enter a valid email address.")
            }
        })
        .await?;
    let password = console.password("Owner password").required(true).await?;
    if !valid_password_length(password.len()) {
        console.error("Use a password of 12 to 72 bytes.");
        return Ok(1);
    }
    let confirm = console.password("Confirm password").required(true).await?;
    if password != confirm {
        console.error("Passwords do not match.");
        return Ok(1);
    }
    let account = application::register(
        &LaravelEnrollmentStore,
        Registration {
            name: &name,
            email: &email,
            enrollment: Enrollment::Bootstrap,
            invitation: None,
        },
        password.len(),
        async || laravel::hash::make(&password).await,
    )
    .await?;
    if account.is_err() {
        console.error("Could not bootstrap an account. Bootstrap only works before the first account exists.");
        return Ok(1);
    }
    console.success("Owner created. Sign in, then request the verification email.");
    Ok(0)
}
