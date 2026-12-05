from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader("../data/HarryPotterAndThePhilosophersStone.pdf")

docs = loader.load()

print("Total number of pages: \n", len(docs))
