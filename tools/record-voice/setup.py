"""Downloads the three free models from Hugging Face into ./models (about 1.1 GB). Needed once."""
import os
os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'
from huggingface_hub import snapshot_download

models = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
kinds = ['*.json', '*.safetensors', '*.txt', '*.npz']
for name in ['mlx-community/chatterbox-turbo-4bit', 'mlx-community/S3TokenizerV2', 'mlx-community/whisper-base.en-mlx']:
    print('Fetching', name)
    snapshot_download(name, local_dir=os.path.join(models, name.split('/')[-1]), allow_patterns=kinds)
snapshot_download('openai/whisper-base.en', local_dir=os.path.join(models, 'whisper-base.en-mlx'),
                  allow_patterns=['tokenizer*.json', 'preprocessor_config.json', 'vocab.json', 'merges.txt', 'normalizer.json',
                                  'added_tokens.json', 'special_tokens_map.json'])
print('Ready. Now run record.py.')
