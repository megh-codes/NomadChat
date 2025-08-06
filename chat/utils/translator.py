import requests

COLAB_TRANSLATION_API = "https://xxxxxxxx.ngrok-free.app/translate"

LANG_MAP = {
    "en": "eng_Latn",
    "hi": "hin_Deva",
    "fr": "fra_Latn",
    "de": "deu_Latn",
    "es": "spa_Latn",
    "zh": "zho_Hans",
    "ar": "arb_Arab",
    "ru": "rus_Cyrl",
}

def translate_text_multi(message_text, src_lang, target_langs):
    translations = {}
    for lang in target_langs:
        try:
            res = requests.post(COLAB_TRANSLATION_API, json={
                "text": message_text,
                "src_lang": src_lang,
                "tgt_lang": lang
            })
            if res.status_code == 200:
                translations[lang] = res.json()["translated_text"]
            else:
                # print(res.json()["error"])
                translations[lang] = "[Translation failed]"
        except Exception as e:
            translations[lang] = f"[Error: {str(e)}]"
    return translations
