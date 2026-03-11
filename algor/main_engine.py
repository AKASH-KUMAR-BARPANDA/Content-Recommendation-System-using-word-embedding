

import torch
from algor.tokenization import vocab_builder
from algor.word2vecmodel import Word2vec
from algor.sentence_vector import sentence_vector
from algor.cosine import top3title



def start(titles, query):
    
    vocab = vocab_builder(titles)
    model = Word2vec(vocab_size=len(vocab), embedding_dim=50)

    title_vectors = torch.stack(
        [sentence_vector(t, model, vocab) for t in titles]
    )

    result = top3title(query, model, vocab, title_vectors, titles)
    
    return result



# if __name__ == "__main__":
#     print(" ")
#     print(".............................................")
#     print("Started...")
#     query = input("enter your title :- ")
#     print("...................  OUTPUT ..................")
#     start(titles, query)
#     print("--------------------  Ended...................")