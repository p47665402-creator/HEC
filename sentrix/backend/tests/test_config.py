from app.core.config import Settings


def test_cors_origin_list_splits_and_trims() -> None:
    settings = Settings(
        _env_file=None,
        cors_origins='http://127.0.0.1:5173, https://example.com, ,',
    )

    assert settings.cors_origin_list == [
        'http://127.0.0.1:5173',
        'https://example.com',
    ]


def test_cors_origin_list_ignores_empty_values() -> None:
    settings = Settings(_env_file=None, cors_origins=' , ')

    assert settings.cors_origin_list == []
