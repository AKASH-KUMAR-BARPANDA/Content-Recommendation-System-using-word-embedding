import torch
import torch.nn.functional as F
from algor.sentence_vector import sentence_vector

def top3title(query, model, vocab, title_vectors, titles):
    q_vec = sentence_vector(query, model, vocab)
    sims = F.cosine_similarity(q_vec.unsqueeze(0), title_vectors)
    top3 = torch.topk(sims, 3).indices
    return [titles[i] for i in top3]