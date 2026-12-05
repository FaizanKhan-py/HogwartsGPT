import os
from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings

load_dotenv()

embeddings = OpenAIEmbeddings(
    model="text-embedding-3-small",
    base_url="https://mychatbot2.services.ai.azure.com/openai/v1/",
    api_key=os.getenv("OPENAI_API_KEY"),
    check_embedding_ctx_length=False,
)

vector_store = Chroma(
    collection_name="hogwarts",
    embedding_function=embeddings,
    persist_directory="./chroma_db",
)

retriever = vector_store.as_retriever(search_kwargs={"k": 4})

if __name__ == "__main__":
    results = retriever.invoke("What did Hagrid give Harry for his birthday?")
    for doc in results:
        print(f"[page {doc.metadata.get('page_label')}]")
        print(doc.page_content[:300])
        print("---")
