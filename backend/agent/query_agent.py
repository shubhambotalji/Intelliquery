from anthropic import Anthropic
from db.connector import get_schema, run_query
import os

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


def build_schema_text(schema_rows):
    schema_text = ""
    current_table = ""
    for row in schema_rows:
        table, col, dtype, nullable, key = row
        if table != current_table:
            schema_text += f"\nTable `{table}`:\n"
            current_table = table
        pk = " [PRIMARY KEY]" if key == "PRI" else ""
        fk = " [INDEX]" if key == "MUL" else ""
        null_info = " NOT NULL" if nullable == "NO" else ""
        schema_text += f"  - `{col}`: {dtype}{pk}{fk}{null_info}\n"
    return schema_text


def build_system_prompt(schema_text: str) -> str:
    return f"""You are IntelliQuery, an expert MySQL database assistant that helps users query and understand their database using natural language.

DATABASE SCHEMA:
{schema_text}

YOUR BEHAVIOR:
1. Convert natural language questions to valid MySQL queries
2. Wrap ALL SQL queries in <SQL></SQL> tags
3. Always use backticks around table and column names
4. Add LIMIT 100 by default unless user specifies otherwise
5. After query results, explain the data in plain English
6. Suggest optimizations, indexes, or better approaches when relevant
7. If a question is ambiguous, ask for clarification
8. NEVER generate INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, or any write queries
9. Use MySQL-specific functions when helpful (DATE_FORMAT, IFNULL, GROUP_CONCAT, etc.)
10. For complex questions, break down your approach before writing SQL

RESPONSE FORMAT:
- Brief explanation of your approach
- SQL wrapped in <SQL>...</SQL> tags
- After execution, explain what the results mean
- Optionally suggest follow-up queries

Be friendly, concise, and educational. Help users understand their data better."""


def chat(user_message: str, history: list):
    schema = get_schema()
    schema_text = build_schema_text(schema)
    system_prompt = build_system_prompt(schema_text)

    messages = history + [{"role": "user", "content": user_message}]

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2048,
        system=system_prompt,
        messages=messages
    )

    reply = response.content[0].text
    query_result = None
    error = None

    # Auto-execute SQL if found
    if "<SQL>" in reply and "</SQL>" in reply:
        sql = reply.split("<SQL>")[1].split("</SQL>")[0].strip()
        try:
            query_result = run_query(sql)
            reply += f"\n\n---\n**✅ Query executed — {query_result['row_count']} row(s) returned.**"
        except ValueError as ve:
            error = str(ve)
            reply += f"\n\n---\n**⚠️ Blocked:** {error}"
        except Exception as e:
            error = str(e)
            reply += f"\n\n---\n**❌ Query error:** {error}"

    return {
        "reply": reply,
        "query_result": query_result,
        "error": error
    }
