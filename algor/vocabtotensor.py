
import torch
from algor.tokenization import tokenize


def encode(sentence,vocab):
    words = tokenize(sentence)
    index = []

    for word in words:
        if word in vocab:
            value = vocab[word]
            index.append(value)
    
    return torch.tensor(index,dtype=torch.long)

    

