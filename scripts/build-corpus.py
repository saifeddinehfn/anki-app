#!/usr/bin/env python3
"""Reproduce Learn French's attributed 10,000-sentence practice bank.

The levels are heuristic practice bands, NOT CEFR assessments. Selection favors
common vocabulary and everyday situations; it is not a sentence frequency rank.
See docs/corpus.md. Raw upstream exports stay outside the repository.
"""
from __future__ import annotations

import argparse
import bz2
import collections
import csv
import hashlib
import json
import math
from pathlib import Path
import re
import statistics
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
EXPORT_DATE = "2026-11-28"
SOURCES = {
    "fra_sentences_detailed.tsv.bz2": ("fra", "2c109062949dc94dd06cf4ecff838eb1592e40bc6f337c2b4eb57241f92de321"),
    "fra_tags.tsv.bz2": ("fra", "59bd43f8041f7c7fd2a1a4d74410e3c47ac5c132839b1f1b1f860e053cd65200"),
    "fra_user_languages.tsv.bz2": ("fra", "444ca6e1a0326de4d474255c85121129e417cd806be5177c8c52105d4e0e962d"),
    "fra_sentences_with_audio.tsv.bz2": ("fra", "64102aee017e1e1571ecb6e6e6adaa7358ceebf2e8dfbe34081739798da18a3f"),
    "fra-ara_links.tsv.bz2": ("fra", "0de250454974928ae52484fa107960d8cd3ed3dae550d6ef22833637b362841d"),
    "ara_sentences_detailed.tsv.bz2": ("ara", "87ca9703efea50aba7a191a547cf6074a6b1f6e18ff58e62be88f873b8900981"),
    "ara_tags.tsv.bz2": ("ara", "8a174a0fe95c76d6b87ff86228481b7ffb9ddca975f9950481c7ff45e28daf7b"),
    "fra_sentences_base.tsv.bz2": ("fra", "c96c142b2c7feff8103919fa516fc48ac762f6981d81f8a80cb4e58bfeabae93"),
}
LEXIQUE_URL = "https://www.lexique.org/databases/Lexique/Lexique415.zip"
LEXIQUE_SHA = "4919964adc4e45ef17c93bdc816152bc8f0857e4c29654299b517e366fd93166"
LICENSE = "CC BY 2.0 FR"
ADVANCED_REVIEW = json.loads((ROOT / "docs" / "advanced-selection.json").read_text(encoding="utf-8"))
ADVANCED_REVIEWED = {row["id"][8:]:row["fr"] for row in ADVANCED_REVIEW["sentences"]}
EDITORIAL_EXCLUSIONS = {sid[8:] for sid in json.loads((ROOT / "docs" / "corpus-editorial-exclusions.json").read_text(encoding="utf-8"))["ids"]}
LEVEL_TARGETS = {"A1": 2000, "A2": 2800, "B1": 2800, "B2": 2400 - len(ADVANCED_REVIEWED), "C1": len(ADVANCED_REVIEWED)}
TOPICS = [
    ("daily", "Au quotidien", "الحياة اليومية"),
    ("people", "Relations et émotions", "العلاقات والمشاعر"),
    ("travel", "Se déplacer", "التنقل والسفر"),
    ("food", "À table et en magasin", "الطعام والتسوق"),
    ("work", "Travail et études", "العمل والدراسة"),
    ("health", "Santé et bien-être", "الصحة والراحة"),
    ("home", "À la maison", "في المنزل"),
    ("ideas", "Avis et société", "الآراء والمجتمع"),
    ("stories", "Raconter et expliquer", "السرد والشرح"),
]
TOPIC_RULES = [
    ("travel", r"\b(train|gare|bus|métro|avion|billet|aéroport|voyage|taxi|rue|route|condui\w*|vélo|voiture|hôtel|touris\w*|plage|vacances|valise|passeport|promen\w*|visiter|visite|trafic|station|marcher|chemin)\b"),
    ("food", r"\b(café|thé|pain|manger|repas|restaurant|déjeun\w*|dîn\w*|cuisine|boire|eau|faim|soif|marché|achet\w*|prix|coût\w*|magasin|commande|pomme\w*|fruits?|légumes?|addition|vendre|argent|payer|cher|chère|courses|aliment\w*|supermarché)\b"),
    ("work", r"\b(travail\w*|réunion|bureau|emploi|patron|collègue\w*|projet|étud\w*|école|profess\w*|appren\w*|leçon|examen|livre|lire|écri\w*|université|entreprise|étudiant\w*|salaire|formation|dossier|document|client\w*|compétence\w*|diplôme|cours)\b"),
    ("health", r"\b(santé|médecin|malade|maladie|médicament|dorm\w*|sommeil|fatigu\w*|douleur|sport|courir|repos|hôpital|pharmacie|exercic\w*|bless\w*|fièvre|dentiste|allerg\w*)\b"),
    ("home", r"\b(maison|appartement|chambre|salon|jardin|porte|fenêtre|meuble|loyer|voisin\w*|nettoy\w*|ranger|ménage|clé|cuisinière|déménag\w*|laver|linge|lampe|chauffage|télévision|télécommande)\b"),
    ("ideas", r"\b(opinion|avis|pense\w*|raison|décision|problème|solution|société|politique|environnement|climat|gouvernement|loi|droit|liberté|responsabilité|économi\w*|débattre|débat|conséquen\w*|influence|néanmoins|cependant|toutefois|doute|risque|effet|valeur\w*|respect\w*|égalité)\b"),
    ("people", r"\b(ami\w*|famille|mère|père|frère|sœur|fils|fille|enfant\w*|heureu\w*|triste|aime\w*|amour|confiance|invité\w*|anniversaire|rencontr\w*|mariage|rire|sourire|fâché\w*|content\w*|gentil\w*|peur|parents|ensemble|mari|femme|sentiment\w*)\b"),
    ("stories", r"\b(hier|lorsque|pendant|soudain|finalement|raconte\w*|souvenir|autrefois|histoire|puisque|alors|depuis|pourtant|parce|tandis|ensuite|autre|avant|après|passé\w*|arrivé\w*)\b"),
]
TOPIC_PATTERNS = [(name, re.compile(pattern, re.I)) for name, pattern in TOPIC_RULES]
TOKEN = re.compile(r"[a-zàâçéèêëîïôöùûüÿœæ]+", re.I)
BAD_CONTENT = re.compile(r"\b(tom|mary|john|boston|tatoeba|trang|sami|layla|fadil|yumi|ken|nancy|poutine|trump|biden|napoléon|dan|anna|meurtr\w*|assassin\w*|violer|violée?s?|tuer|tuée?s?|suicid\w*|nazis?|hitler|merde|putain|salope\w*|connard\w*|encul\w*|cul|sexe|sexuel\w*|porn\w*|nègre\w*|pédé\w*|bite|vagin|couilles|baiser|terroris\w*|explosif\w*|bombe\w*|cadavre|tortur\w*|pistolet|fusil|flingue|cocaïne|héroïne|cannabis|marihuana|marijuana|sodom\w*|prostitu\w*|racis\w*|colonialis\w*|colons|soldats|obus|guerre|chiant\w*|conne?s?|imbécile|araignées|pachinko)\b|\bcouche avec\b", re.I)
EXPLICIT_OR_META = re.compile(r"\b(con|cons|conne|connes|cunnilingus|fellatio\w*|masturb\w*|orgasm\w*|viagra|sperme|baise\w*|succube|gestation|drag queen|prédat\w*|ségrég\w*|génocid\w*|amput\w*|esclav\w*|fout\w*|bordel|nichon\w*|nichons|nichon|téton\w*|sodom\w*)\b|\bquoique ce soit\b", re.I)
BAD_TAG = re.compile(r"(^@|quote|^by |^trad\.|^from |archa|vulg|sex|racis|offens|unnatural|not natural|not grammatical|wrong|incorrect|^bad |old.fashioned|^check|non.standard|pidgin|literary|literature|mathemat|maths|mathématiques|^change|not a sentence|non.literal|non literal|literal translation|ambiguous|proverb|poème|chanson|lyrics)", re.I)
ADVANCED = re.compile(r"\b(néanmoins|toutefois|en revanche|par conséquent|en l'occurrence|voire|lesquels|auxquels|duquel|auquel|d'autant|faute de|quant à|à l'issue|en vertu|quitte à|en ce qui|compte tenu|notamment|susceptible|s'avère|dans le cadre|à cet égard|en matière de)\b", re.I)
COMPLEX = re.compile(r"\b(pourvu que|à condition que|à moins que|quoique|encore que|en dépit|non seulement|force est|il n'en demeure|dans la mesure où|pour autant|ce n'est pas tant|en admettant que|à supposer|quand bien même|d'autant plus que|sans pour autant|si ce n'est|pour peu que)\b", re.I)
SUBCLAUSE = re.compile(r"\b(que|qui|dont|lorsque|puisque|parce|tandis|afin|pendant|même si|si|cependant|pourtant)\b", re.I)
LITERARY = re.compile(r"\b(fût|fussent|fûmes|eût|eussent|eûmes|pût|pussent|dussent|dût|sussent|sût|eusses|fusses|mourut|alla|vîmes|vînt|advint|jadis|soudainement)\b", re.I)
STOP = set("je tu il elle on nous vous ils elles me te se le la les un une des de du au aux en y a à est et ou que qui qu ce c d l j m n s t ne pas plus pour par sur dans avec sans mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ça ces cet cette ce c'est dont tout tous toute toutes aussi bien très si oui non encore déjà mais donc alors".split())
ALIASES = {"j":"je", "m":"me", "t":"te", "s":"se", "n":"ne", "d":"de", "l":"le", "c":"ce", "qu":"que"}
STARTER_ORDER = ["6692", "1460502", "6219297", "5563351", "609944", "6551", "4767900", "10459", "3093166", "373211", "9852367", "479022", "2620600", "3669707", "1188039", "333860", "1974688", "337409", "13849", "6400"]
REVIEW_EXCLUDED_IDS = {
    # Upstream examples rejected during the editorial spot review: grammar,
    # awkward translation, fragment, unsuitable discourse or misleading tense.
    "6060090", "4675158", "12704160", "562457", "8875254", "802271",
    "8328235", "4957611", "1987364", "1267503", "1406793", "11911358",
    "5269569", "2037207", "2037209", "533239", "945502", "636531",
    "1804347", "13994422", "1036485", "1322403", "8669892", "12388943",
    "5445874", "3986", "1261652", "1475007", "2037205", "1799101",
}


def rows(path):
    with bz2.open(path, "rt", encoding="utf-8") as file:
        # Tatoeba exports contain unquoted literal sentences, not RFC4180 quoting.
        yield from csv.reader(file, delimiter="\t", quoting=csv.QUOTE_NONE)


def normalized(text):
    return " ".join(text.replace("’", "'").replace("\u00a0", " ").replace("\u202f", " ").split())


def download(cache, allow_changed=False):
    cache.mkdir(parents=True, exist_ok=True)
    manifest = []
    for name, (lang, expected) in SOURCES.items():
        url = f"https://downloads.tatoeba.org/exports/per_language/{lang}/{name}"
        path = cache / name
        if not path.exists():
            with urllib.request.urlopen(url, timeout=120) as response:
                path.write_bytes(response.read())
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual != expected and not allow_changed:
            raise ValueError(f"Upstream snapshot changed for {name}. Use the recorded snapshot or deliberately pass --allow-changed-sources and re-review output.")
        manifest.append({"file": name, "url": url, "sha256": actual})
    archive = cache / "Lexique415.zip"
    if not archive.exists():
        with urllib.request.urlopen(LEXIQUE_URL, timeout=120) as response:
            archive.write_bytes(response.read())
    actual = hashlib.sha256(archive.read_bytes()).hexdigest()
    if actual != LEXIQUE_SHA and not allow_changed:
        raise ValueError("Lexique archive changed; explicit source update required.")
    with zipfile.ZipFile(archive) as z:
        (cache / "Lexique4.15.txt").write_bytes(z.read("Lexique 415/Lexique4.15.txt"))
    manifest.append({"file":"Lexique415.zip", "url":LEXIQUE_URL, "sha256":actual})
    return manifest


def lexicon(cache):
    lemma_frequency = {}
    by_word = {}
    with (cache / "Lexique4.15.txt").open(encoding="utf-8-sig") as file:
        for row in csv.DictReader(file, delimiter="\t"):
            word, lemma = row["1_Mot"], row["4_Lemme"]
            frequency = float(row["12_FreqLemme"] or 0)
            lemma_frequency[lemma] = max(lemma_frequency.get(lemma, 0), frequency)
            old = by_word.get(word)
            if old is None or frequency > old[1]:
                by_word[word] = (lemma, frequency, row["9_InfoVER"])
    ranked = {word:i + 1 for i,(word,_) in enumerate(sorted(lemma_frequency.items(), key=lambda x:(-x[1],x[0])))}
    return by_word, ranked


def classify(text, words, lex, rank):
    clean = text.lower()
    content = [ALIASES.get(w, w) for w in words if w not in STOP]
    if not content:
        content = words
    ranks = [rank.get(lex.get(w, (w,0,""))[0], 40000) for w in content]
    sorted_ranks = sorted(ranks)
    rare = sorted_ranks[max(0, math.ceil(len(ranks) * .85) - 1)]
    rare_count = sum(r > 6000 for r in ranks)
    unknown = sum(w not in lex and w not in STOP for w in words)
    complexity = len(COMPLEX.findall(clean)) + len(re.findall(r"(?:^|[,;.?!]\s*)bien que\b", clean))
    advanced = len(ADVANCED.findall(clean))
    clauses = len(SUBCLAUSE.findall(clean))
    count = len(words)
    if (complexity and count >= 15 and clauses >= 1 and rare > 2500) or (advanced >= 1 and count >= 16 and clauses >= 1) or (clauses >= 3 and count >= 25 and rare > 5000):
        level = "C1"
    elif complexity or advanced or (count >= 19 and clauses >= 2) or (count >= 14 and rare > 6500) or rare_count >= 3:
        level = "B2"
    elif count > 13 or clauses >= 2 or rare > 3500 or rare_count >= 1:
        level = "B1"
    elif count > 8 or clauses >= 1 or rare > 1400:
        level = "A2"
    else:
        level = "A1"
    if level == "A1":
        # A short sentence is not automatically elementary: move non-present
        # conjugations out of the first band, except lexical ambiguities that
        # also have a present/infinitive reading in the source lexicon.
        inflections = [lex[w][2] for w in words if w in lex]
        if any(re.search(r"ind:(imp|fut|pas)|par:pas|cnd:|sub:", value) and not re.search(r"ind:pre|imp:pre|\binf\b", value) for value in inflections):
            level = "A2"
    # Frequency is only a selection aid, never exposed as a sentence popularity score.
    ease = sum(math.log1p(r) for r in ranks) / len(ranks)
    return level, unknown, ease, rare


def topic_for(text):
    best = (0, "daily")
    for name, pattern in TOPIC_PATTERNS:
        count = len(pattern.findall(text))
        if count > best[0]:
            best = (count,name)
    return best[1]


def make_candidates(cache):
    lex, rank = lexicon(cache)
    native = {r[2] for r in rows(cache / "fra_user_languages.tsv.bz2") if len(r) >= 3 and r[1] == "5" and r[2] != "\\N"}
    tags = collections.defaultdict(set)
    for row in rows(cache / "fra_tags.tsv.bz2"):
        if len(row) >= 2:
            tags[row[0]].add(row[1])
    originals = {r[0] for r in rows(cache / "fra_sentences_base.tsv.bz2") if len(r)>=2 and r[1]=="0"}
    arabic = {}
    flagged_arabic = {r[0] for r in rows(cache / "ara_tags.tsv.bz2") if len(r) >= 2 and BAD_TAG.search(r[1])}
    for row in rows(cache / "ara_sentences_detailed.tsv.bz2"):
        if len(row) >= 4 and row[0] not in flagged_arabic and row[3] not in ("", "\\N") and re.search(r"[\u0600-\u06ff]", row[2]):
            arabic[row[0]] = row
    links = collections.defaultdict(list)
    for row in rows(cache / "fra-ara_links.tsv.bz2"):
        if len(row)>=2 and row[1] in arabic:
            links[row[0]].append(row[1])
    audio = {}
    spoken_by_native = set()
    allowed_audio = {"CC0 1.0", "CC BY 2.0 FR", "CC BY 3.0", "CC BY 4.0", "CC BY-SA 3.0", "CC BY-SA 4.0"}
    for row in rows(cache / "fra_sentences_with_audio.tsv.bz2"):
        if len(row) >= 4 and row[2] in native:
            spoken_by_native.add(row[0])
        if len(row) >= 4 and row[3] in allowed_audio:
            audio.setdefault(row[0], {"url":f"https://tatoeba.org/audio/download/{row[1]}", "author":row[2], "license":row[3], "attributionUrl":row[4] if len(row)>4 and row[4] else f"https://tatoeba.org/en/user/profile/{row[2]}"})
    candidates = []
    seen = set()
    exclusions = collections.Counter()
    for row in rows(cache / "fra_sentences_detailed.tsv.bz2"):
        if len(row) < 4: continue
        sid, _, original_text, author = row[:4]
        if sid in REVIEW_EXCLUDED_IDS or sid in EDITORIAL_EXCLUSIONS:
            exclusions["editorial_spot_review"] += 1; continue
        if author not in native:
            exclusions["owner_not_self_reported_native"] += 1; continue
        if any(BAD_TAG.search(t) for t in tags[sid]):
            exclusions["upstream_tag"] += 1; continue
        text = normalized(original_text)
        if not text or len(text) > 310 or not re.search(r"[.!?]$",text) or re.search(r"[\[\]{}()<>|@#\\]|https?:|\.{2,}|[0-9]{3}|[;:]",text) or text.upper() == text:
            exclusions["format"] += 1; continue
        if BAD_CONTENT.search(text) or EXPLICIT_OR_META.search(text) or LITERARY.search(text):
            exclusions["scope_or_register"] += 1; continue
        if re.search(r"[\u0400-\u04ff\u0600-\u06ff\u4e00-\u9fff]",text):
            exclusions["mixed_script"] += 1; continue
        words = TOKEN.findall(text.lower())
        if not 2 <= len(words) <= 36:
            exclusions["length"] += 1; continue
        signature = " ".join(words)
        if signature in seen:
            exclusions["normalized_duplicate"] += 1; continue
        level, unknown, ease, rare = classify(text, words, lex, rank)
        if sid in ADVANCED_REVIEWED:
            if text != ADVANCED_REVIEWED[sid]:
                raise ValueError(f"Reviewed advanced source changed: {sid}; review its wording before publication.")
            level = "C1"
        elif level == "C1":
            level = "B2"
        if unknown > 0 or rare > 16000:
            exclusions["unusual_vocabulary"] += 1; continue
        # Reject unusual proper names inside the sentence; conventional places remain.
        capitalized = re.findall(r"(?<![.!?])\s+([A-ZÀÂÉÈÊËÎÏÔÙÛÜ][a-zàâçéèêëîïôùûüÿœ]+)", text)
        if any(w.lower() not in lex and w not in {"France", "Paris", "Europe", "Internet", "Bonjour", "Salut", "Merci", "Oui", "Non"} for w in capitalized):
            exclusions["proper_names"] += 1; continue
        seen.add(signature)
        linked = sorted(links.get(sid, []), key=lambda aid:(len(arabic[aid][2]),int(aid)))
        translation = arabic[linked[0]] if linked else None
        topic = topic_for(text)
        quality = 18 - ease + (2 if translation else 0) + (5 if sid in spoken_by_native else 0) + (1 if sid in audio else 0) + (6 if "OK" in tags[sid] else 0) + (.8 if sid in originals else 0) + (.8 if re.search(r"\b(je|j'|tu|vous|on|nous)\b",text,re.I) else 0)
        entry = {"id":f"tatoeba-{sid}", "fr":text, "ar":normalized(translation[2]) if translation else None, "level":level, "topic":topic, "source":{"url":f"https://tatoeba.org/en/sentences/show/{sid}", "author":author, "license":LICENSE}}
        if translation:
            entry["arabicSource"] = {"url":f"https://tatoeba.org/en/sentences/show/{translation[0]}","author":translation[3],"license":LICENSE}
        if sid in audio:
            entry["audio"] = audio[sid]
        candidates.append((quality, int(sid), signature, entry))
    return candidates,dict(exclusions)


def select(candidates):
    chosen = []
    for level, target in LEVEL_TARGETS.items():
        pool = [row for row in candidates if row[3]["level"] == level]
        pool.sort(key=lambda row:(-row[0],row[1]))
        grouped = {topic:[] for topic,_,_ in TOPICS}
        for row in pool:
            grouped[row[3]["topic"]].append(row)
        cursors = collections.Counter()
        heads = collections.Counter()
        tails = collections.Counter()
        level_chosen = []
        while len(level_chosen) < target:
            progressed = False
            for topic,_,_ in TOPICS:
                items = grouped[topic]
                while cursors[topic] < len(items):
                    row = items[cursors[topic]]
                    cursors[topic] += 1
                    words = row[2].split()
                    content = [w for w in words if w not in STOP]
                    head,tail = " ".join(content[:3])," ".join(content[-3:])
                    if heads[head] >= 3 or tails[tail] >= 3:
                        continue
                    heads[head] += 1; tails[tail] += 1
                    level_chosen.append(row[3]);progressed = True;break
                if len(level_chosen) >= target: break
            if not progressed:
                raise ValueError(f"Only {len(level_chosen)} eligible {level} sentences for target {target}; do not fill with duplicates or weaker level labels.")
        chosen.extend(level_chosen)
    return chosen


def order_for_display(subset, level):
    if level != "A1":
        return subset
    priority = {f"tatoeba-{sid}":i for i,sid in enumerate(STARTER_ORDER)}
    return sorted(subset, key=lambda row:priority.get(row["id"], len(priority)))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache",type=Path,required=True)
    parser.add_argument("--allow-changed-sources",action="store_true")
    parser.add_argument("--analyse-only",action="store_true")
    args=parser.parse_args()
    inputs=download(args.cache,args.allow_changed_sources)
    candidates,exclusions=make_candidates(args.cache)
    print(json.dumps({"candidates":len(candidates),"levels":dict(collections.Counter(r[3]["level"] for r in candidates)),"arabicCandidates":sum(bool(r[3]["ar"]) for r in candidates),"exclusions":exclusions},ensure_ascii=False))
    if args.analyse_only:return
    selected=select(candidates)
    out=ROOT/"public"/"data";out.mkdir(parents=True,exist_ok=True)
    levels=[]
    for level in LEVEL_TARGETS:
        subset=order_for_display([r for r in selected if r["level"]==level], level)
        data=json.dumps(subset,ensure_ascii=False,separators=(",",":"))+"\n"
        (out/f"{level}.json").write_text(data,encoding="utf-8")
        levels.append({"id":level,"count":len(subset),"path":f"/data/{level}.json","arabicCount":sum(bool(r["ar"]) for r in subset),"audioCount":sum(bool(r.get("audio")) for r in subset),"bytes":len(data.encode()),"sha256":hashlib.sha256(data.encode()).hexdigest()})
    catalog={"version":"1.0.0","total":len(selected),"exportDate":EXPORT_DATE,"levels":levels,"topics":[{"id":i,"labelFr":fr,"labelAr":ar} for i,fr,ar in TOPICS],"arabicCount":sum(bool(r["ar"]) for r in selected),"audioCount":sum(bool(r.get("audio")) for r in selected),"source":{"name":"Tatoeba","url":"https://tatoeba.org","license":LICENSE,"licenseUrl":"https://creativecommons.org/licenses/by/2.0/fr/"},"selectionSource":{"name":"Lexique 4.15","authors":"Boris New, Christophe Pallier et collaborateurs","url":"https://www.lexique.org/","license":"CC BY-SA 4.0"},"attributionPath":"/data/ATTRIBUTION.md","levelMethod":"Repères de difficulté estimés automatiquement, non évaluations CECRL officielles.","selectionNote":"Phrases filtrées pour la pratique, avec priorité au vocabulaire fréquent. Ce corpus ne classe pas les 10 000 phrases les plus prononcées en France.","arabicNote":"Traductions arabes présentes uniquement lorsqu'une traduction directe est disponible dans la source. Le coach peut expliquer les autres phrases à la demande.","audioNote":"Enregistrements Tatoeba uniquement avec licence de réutilisation explicite. Les autres phrases utilisent la voix de synthèse de l'appareil.","metadataLicense":"CC BY-SA 4.0","metadataLicenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"}
    (out/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    manifest={"version":"1.0.0","snapshotDate":EXPORT_DATE,"inputs":inputs,"outputs":levels,"selectedCount":len(selected),"candidateCount":len(candidates),"exclusions":exclusions,"upstreamWordingPreserved":True,"normalization":"ASCII apostrophes and ordinary spaces; punctuation and wording otherwise retained.","manuallyProofreadAllSentences":False,"levelLabelsCertified":False,"corpusIsSentenceFrequencyRanking":False,"nativeOwnership":"Tatoeba owners self-report French skill level 5. This is not independent native-speaker certification.","lexique":{"version":"4.15","authors":"Boris New, Christophe Pallier and collaborators","url":"https://www.lexique.org/","license":"CC BY-SA 4.0","use":"Lemmas and subtitle word frequencies used for vocabulary filtering and approximate practice bands."}}
    (ROOT/"docs"/"corpus-sources.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"selected":len(selected),"levels":levels,"arabicCount":catalog["arabicCount"],"audioCount":catalog["audioCount"]},ensure_ascii=False))


if __name__ == "__main__":
    main()
