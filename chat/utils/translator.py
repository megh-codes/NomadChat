# chat/utils/translator.py
# import requests

# GOOGLE_TRANSLATE_URL = "https://translation.googleapis.com/language/translate/v2"
# API_KEY = "YOUR_GOOGLE_API_KEY"  # or use env var

# def translate_text(text, source_lang, target_lang):
#     if source_lang == target_lang:
#         return text
#     payload = {
#         'q': text,
#         'source': source_lang,
#         'target': target_lang,
#         'format': 'text',
#         'key': API_KEY
#     }
#     response = requests.post(GOOGLE_TRANSLATE_URL, data=payload)
#     result = response.json()
#     return result['data']['translations'][0]['translatedText']
