"""Message text builders used by use cases.

Formatting (MarkdownV2 escaping) lives in the telegram adapter;
use cases ask the adapter helpers via these thin wrappers imported by adapters.
This module only holds intent labels for tests — actual MD formatting is in adapters.telegram.
"""
