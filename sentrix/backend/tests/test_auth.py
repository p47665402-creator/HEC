def register(client, email: str = 'user@example.com', password: str = 'motdepasse-securise'):
    return client.post(
        '/api/auth/register',
        json={'email': email, 'password': password},
    )


def test_register_creates_user_and_session(client) -> None:
    response = register(client, email='User@Example.com')

    assert response.status_code == 201
    assert response.json()['email'] == 'user@example.com'
    me = client.get('/api/auth/me')
    assert me.status_code == 200
    assert me.json()['email'] == 'user@example.com'


def test_register_rejects_duplicate_email(client) -> None:
    assert register(client).status_code == 201

    response = register(client)

    assert response.status_code == 409


def test_register_validates_payload(client) -> None:
    response = client.post(
        '/api/auth/register',
        json={'email': 'invalide', 'password': 'court'},
    )

    assert response.status_code == 422


def test_login_rejects_invalid_password(client) -> None:
    assert register(client).status_code == 201
    assert client.post('/api/auth/logout').status_code == 204

    response = client.post(
        '/api/auth/login',
        json={'email': 'user@example.com', 'password': 'mauvais-mot-de-passe'},
    )

    assert response.status_code == 401


def test_login_creates_new_session(client) -> None:
    assert register(client).status_code == 201
    assert client.post('/api/auth/logout').status_code == 204

    response = client.post(
        '/api/auth/login',
        json={'email': 'user@example.com', 'password': 'motdepasse-securise'},
    )

    assert response.status_code == 200
    assert client.get('/api/auth/me').status_code == 200


def test_logout_deletes_session(client) -> None:
    assert register(client).status_code == 201

    response = client.post('/api/auth/logout')

    assert response.status_code == 204
    assert client.get('/api/auth/me').status_code == 401


def test_sessions_can_be_listed_and_revoked(client) -> None:
    assert register(client).status_code == 201

    response = client.get('/api/auth/sessions')

    assert response.status_code == 200
    sessions = response.json()
    assert len(sessions) == 1
    revoke = client.delete(f"/api/auth/sessions/{sessions[0]['id']}")
    assert revoke.status_code == 204
    assert client.get('/api/auth/me').status_code == 401


def test_me_requires_authentication(client) -> None:
    response = client.get('/api/auth/me')

    assert response.status_code == 401
