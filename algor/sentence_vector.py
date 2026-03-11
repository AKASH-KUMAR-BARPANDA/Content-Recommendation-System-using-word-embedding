import torch
from algor.vocabtotensor import encode

def sentence_vector(sentence, model, vocab):
    encoded = encode(sentence, vocab)
    if encoded.numel() == 0:
        return torch.zeros(model.embedding.embedding_dim)

    with torch.no_grad():
        return model(encoded)