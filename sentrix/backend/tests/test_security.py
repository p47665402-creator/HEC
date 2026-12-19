from app.core.security import hash_password, hash_token, verify_password


def test_password_hashing_verifies_correct_password() -> None:
    hashed = hash_password('motdepasse-securise')

    assert hashed != 'motdepasse-securise'
    assert verify_password('motdepasse-securise', hashed)
    assert not verify_password('autre-mot-de-passe', hashed)


def test_token_hash_is_deterministic() -> None:
    assert hash_token('jeton-secret') == hash_token('jeton-secret')
    assert hash_token('jeton-secret') != hash_token('autre-jeton')
