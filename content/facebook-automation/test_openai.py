import sys
sys.path.insert(0, '.')
from process_daily import rewrite_with_openai
text = 'Hello world'
result = rewrite_with_openai(text, 'test')
print('Result:', result)