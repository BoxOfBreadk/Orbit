"""Run once to download the model weights. No API credentials required."""
import hashlib, pathlib, urllib.request
root=pathlib.Path(__file__).resolve().parent/'.models'
root.mkdir(exist_ok=True)
files=[
('encoder.onnx','Xenova/all-MiniLM-L6-v2/resolve/main/onnx/model_quantized.onnx','afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1'),
('tokenizer.json','Xenova/all-MiniLM-L6-v2/resolve/main/tokenizer.json','da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0'),
('qwen.gguf','Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf','74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db')]
def valid(path,digest):
    if not path.exists():return False
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()==digest
if __name__=='__main__':
    for filename,source,digest in files:
        dest=root/filename
        if not valid(dest,digest):
            tmp=dest.with_suffix('.partial')
            print('Downloading',filename)
            urllib.request.urlretrieve('https://huggingface.co/'+source,tmp)
            if not valid(tmp,digest):raise ValueError('Unexpected file checksum for '+filename)
            tmp.replace(dest)
        print(filename,'ready')
