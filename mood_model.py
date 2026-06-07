from textblob import TextBlob


def detect_mood(text):
    if not text or not text.strip():
        return "relaxed"

    text = text.lower()

    analysis = TextBlob(text)
    polarity = analysis.sentiment.polarity

    if any(word in text for word in [
        "energetic",
        "excited",
        "pumped",
        "hyped"
    ]):
        return "energetic"

    if any(word in text for word in [
        "funky",
        "groovy",
        "dance",
        "party"
    ]):
        return "funky"

    if any(word in text for word in [
        "love",
        "romantic",
        "crush",
        "date"
    ]):
        return "romantic"

    if any(word in text for word in [
        "focus",
        "study",
        "concentrate",
        "work"
    ]):
        return "focus"

    if any(word in text for word in [
        "sleep",
        "sleepy",
        "tired",
        "drowsy"
    ]):
        return "sleepy"

    if any(word in text for word in [
        "angry",
        "mad",
        "furious",
        "rage"
    ]):
        return "angry"

    if polarity > 0.5:
        return "happy"

    elif polarity > 0.1:
        return "relaxed"

    elif polarity < -0.2:
        return "sad"

    return "relaxed"