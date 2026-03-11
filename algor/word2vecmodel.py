# word2vecmodel.py


import torch.nn as nn

class Word2vec(nn.Module):
    def __init__(self,vocab_size,embedding_dim):
        super().__init__()

        self.embedding = nn.Embedding(vocab_size,embedding_dim)

    def forward(self,x):
        x = self.embedding(x)
        return x.mean(dim=0)
