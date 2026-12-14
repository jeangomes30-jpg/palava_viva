# Palavra Viva — Agentes em Python (LangGraph + Google ADK + MCP)

Fundação dos 5 agentes (**Esdras**, **Paulo**, **Barnabé**, **Timóteo**, **Salomão**).

No **Prompt 0 (Fundação)**:
- Define os contratos de estado do grafo, o registro dos 5 agentes, o cliente RAG vazio (`EmptyRagClient`), os guardrails (crise → CVV 188, Regra 6, identidade de IA) e os contratos de ferramentas MCP.
- Os contratos de voz neural `pt-BR`, pronúncia bíblica e memória por agente já nascem tipados aqui (implementação completa no Prompt 11).
- Zero conteúdo bíblico real carregado e zero chamadas externas à API do Gemini no Prompt 0.

## Executar testes

```powershell
python -m unittest discover -s agents/tests -p "test_*.py" -v
```
