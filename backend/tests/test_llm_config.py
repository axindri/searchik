from searchik.config import Settings


def test_agent_base_url_from_access_id() -> None:
    s = Settings(
        llm_api_key="key",
        llm_agent_access_id="8603e153-2949-4842-954f-3281ffe33cf2",
        llm_model="agent",
    )
    assert s.llm_openai_base_url.endswith(
        "/agents/8603e153-2949-4842-954f-3281ffe33cf2/v1"
    )
    assert s.llm_chat_model == "agent"


def test_agent_base_url_empty_without_access_id() -> None:
    s = Settings(llm_api_key="key")
    assert s.llm_openai_base_url == ""