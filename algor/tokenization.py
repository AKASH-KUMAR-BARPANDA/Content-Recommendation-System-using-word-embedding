

def tokenize(sentence) -> str:
    return sentence.lower().split()


def vocab_builder(titles:list[str]) -> dict:
    vocab = {}
    idx = 0

    for sentence in titles:
        for word in tokenize(sentence):
            if word not in vocab:
                vocab[word] = idx # it will also assign if not present
                idx+=1
    
    return vocab

