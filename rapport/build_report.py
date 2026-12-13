# Génère compte-rendu.pdf à partir des sorties réelles enregistrées dans captures/.
import json, re, sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Preformatted, Table,
                                TableStyle, PageBreak, KeepTogether)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

F = '/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('S', F + 'DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('SB', F + 'DejaVuSans-Bold.ttf'))
pdfmetrics.registerFont(TTFont('SI', F + 'DejaVuSans-Oblique.ttf'))
pdfmetrics.registerFont(TTFont('M', F + 'DejaVuSansMono.ttf'))
pdfmetrics.registerFontFamily('S', normal='S', bold='SB', italic='SI', boldItalic='SB')

C = '/home/claude/captures/'
body = ParagraphStyle('b', fontName='S', fontSize=9.5, leading=13.5, spaceAfter=5)
h1 = ParagraphStyle('h1', fontName='SB', fontSize=14, leading=18, spaceBefore=6, spaceAfter=6,
                    textColor=colors.HexColor('#1d4ed8'))
h2 = ParagraphStyle('h2', fontName='SB', fontSize=10.5, leading=14, spaceBefore=6, spaceAfter=3)
cap = ParagraphStyle('c', fontName='SI', fontSize=8.5, leading=11, textColor=colors.HexColor('#374151'),
                     spaceAfter=8)
title = ParagraphStyle('t', fontName='SB', fontSize=22, leading=27, textColor=colors.HexColor('#1d4ed8'))
code = ParagraphStyle('m', fontName='M', fontSize=6.6, leading=8.2)
small = ParagraphStyle('s', fontName='S', fontSize=8.5, leading=11)

def P(t, s=body): return Paragraph(t, s)

def term(text, maxw=105):
    lines = []
    for l in text.rstrip('\n').split('\n'):
        l = l.replace('\t', '  ')
        while len(l) > maxw:
            lines.append(l[:maxw]); l = '    ' + l[maxw:]
        lines.append(l)
    pre = Preformatted('\n'.join(lines), code)
    t = Table([[pre]], colWidths=[17 * cm])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
                           ('TEXTCOLOR', (0, 0), (-1, -1), colors.white),
                           ('LEFTPADDING', (0, 0), (-1, -1), 7), ('TOPPADDING', (0, 0), (-1, -1), 6),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
    code_w = ParagraphStyle('mw', parent=code, textColor=colors.HexColor('#e2e8f0'))
    pre2 = Preformatted('\n'.join(lines), code_w)
    t = Table([[pre2]], colWidths=[17 * cm])
    t.setStyle(TableStyle([('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#0f172a')),
                           ('LEFTPADDING', (0, 0), (-1, -1), 7), ('TOPPADDING', (0, 0), (-1, -1), 6),
                           ('BOTTOMPADDING', (0, 0), (-1, -1), 6)]))
    return t

def placeholder(what):
    t = Table([[Paragraph('<b>CAPTURE À INSÉRER</b> : ' + what, small)]], colWidths=[17 * cm])
    t.setStyle(TableStyle([('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#b45309'), None, (4, 2)),
                           ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#fffbeb')),
                           ('TOPPADDING', (0, 0), (-1, -1), 14), ('BOTTOMPADDING', (0, 0), (-1, -1), 14)]))
    return t

def block(title_, t, legend):
    return KeepTogether([P(title_, h2), t, Spacer(1, 3), P(legend, cap)])

def compact(path):
    """Résume un fichier de requêtes : titre, ligne de requête, statut, corps JSON compact."""
    raw = open(C + path).read().split('### ')[1:]
    out = []
    for blk in raw:
        lines = blk.rstrip().split('\n')
        title_, req, status = lines[0], lines[1], lines[2]
        js = '\n'.join(lines[3:])
        try: js = json.dumps(json.loads(js), ensure_ascii=False)
        except Exception: pass
        out.append(f'# {title_}\n$ {req}\n{status}\n{js}\n')
    return '\n'.join(out)

story = []
# ---------------- Page de garde + synthèse ----------------
story += [P('CampusPrêt', title), P('du contrat d’API à la mise en production', h1),
          P('Master Informatique · Technologie Web et Mobile · TP global (séances 1 à 5) · 2026–2027', small),
          P('Nom, prénom : ______________________ &nbsp;&nbsp; Date : 13/12/2026', small), Spacer(1, 8)]
story.append(P('<b>Principe de ce compte rendu.</b> Chaque partie du sujet est résumée en quelques lignes, '
               'suivie des captures demandées, chacune avec une légende. Les sorties de terminal ci-dessous sont '
               'des <b>sorties réelles</b> (API lancée sur PostgreSQL 16, tests exécutés). Les captures qui '
               'exigent un navigateur, un téléphone, Docker ou GitHub sont signalées par un cadre orangé '
               '« CAPTURE À INSÉRER » : elles se prennent sur votre machine en suivant la légende indiquée.'))
rows = [['Partie', 'Dossier du code', 'Vérifié'],
        ['2. Contrat, HTTP, TypeScript', 'contrat/', 'tsc, json-server + curl -i'],
        ['3. API sécurisée', 'api/', 'lint, tsc, 31 tests, scénario HTTP'],
        ['4. Site web', 'web/', 'tsc, vite build, proxy → API'],
        ['5. Application mobile', 'mobile/', 'tsc, expo export (bundle Android)'],
        ['6. Tests, Docker, CI', 'api/', 'tests ; Dockerfile/Compose à lancer']]
t = Table(rows, colWidths=[5.5 * cm, 3.5 * cm, 8 * cm])
t.setStyle(TableStyle([('FONT', (0, 0), (-1, -1), 'S', 8.5), ('FONT', (0, 0), (-1, 0), 'SB', 8.5),
                       ('GRID', (0, 0), (-1, -1), .4, colors.grey),
                       ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dbeafe'))]))
story += [t, Spacer(1, 6)]

# ---------------- 2. Contrat ----------------
story += [P('2. Contrat, HTTP et TypeScript', h1),
          P('<b>Ce que j’ai fait.</b> J’ai écrit dans <font name="M">types.ts</font> les types <font name="M">Item</font>, '
            '<font name="M">Loan</font> et <font name="M">Page&lt;T&gt;</font> (plus <font name="M">User</font> et le format '
            'd’erreur), puis un <font name="M">db.json</font> de 6 objets servi par json-server sur le port 3001. '
            'Un client <font name="M">fetch</font> typé teste <font name="M">response.ok</font> (fetch ne rejette pas sur un '
            '404) et normalise la réponse de json-server (tableau brut, identifiants en chaînes) vers l’enveloppe '
            '<font name="M">{ data, total, page, limit }</font> du contrat, comme à l’atelier 1.'),
          block('Capture 2.1 : curl -i sur /items',
                term('$ curl -i "http://localhost:3001/items?category=LAPTOP"\n' + open(C + 'c2.txt').read()),
                'Statut <b>200 OK</b> et en-tête <b>Content-Type: application/json</b> (à entourer en rouge dans la '
                'version finale). json-server n’envoie pas de Cache-Control ; l’ETag permet une revalidation.')]

# ---------------- 3. API ----------------
story += [PageBreak(), P('3. L’API sécurisée', h1),
          P('<b>Ce que j’ai fait.</b> Je suis parti de l’API de l’atelier 5 (Express 5, Zod, Prisma 7, argon2, JWT, '
            'helmet) en gardant <font name="M">app.ts</font>, <font name="M">db.ts</font> et <font name="M">middleware/</font>. '
            'Le schéma Prisma définit <font name="M">User</font>, <font name="M">Item</font> et <font name="M">Loan</font>, '
            'avec une migration PostgreSQL et un seed (1 administrateur, 2 étudiants, 6 objets). Chaque corps est validé '
            'par Zod (422 <font name="M">VALIDATION_ERROR</font>) ; l’inscription impose le rôle STUDENT et '
            '<font name="M">POST /items</font> passe par <font name="M">requireRole(\'ADMIN\')</font>. L’emprunt s’exécute '
            'dans une <font name="M">prisma.$transaction</font> : verrou sur la ligne de l’étudiant, objet libre, moins de '
            '2 prêts, création du prêt (échéance +7 jours). Un <b>index unique partiel</b> '
            '<font name="M">WHERE "returnedAt" IS NULL</font>, ajouté à la main dans la migration, interdit deux prêts '
            'en cours sur le même objet même si le code est contourné. Le retour vérifie que le prêt appartient à '
            'l’utilisateur (403 sinon).'),
          block('Capture 3.1 : requests.http, emprunts (201, 409 ITEM_UNAVAILABLE, 201, 409 LOAN_LIMIT)',
                term(compact('c3_requests.txt'), 112),
                'Dans cet ordre : emprunt réussi (<b>201</b>), objet déjà prêté (<b>409 ITEM_UNAVAILABLE</b>), second prêt de '
                'Léa, puis troisième prêt refusé (<b>409 LOAN_LIMIT</b>). Ces réponses sont celles de la requête HTTP réelle '
                '(rejouées avec curl ; dans VS Code, REST Client affiche les mêmes statuts et corps).'),
          block('Capture 3.2 : retour par un autre étudiant, puis par l’emprunteur',
                term(compact('c3_return403.txt') + '\n' + compact('c3_return200.txt'), 112),
                'Yanis tente de rendre le prêt de Léa : <b>403 FORBIDDEN</b>. Léa le rend ensuite : <b>200</b> avec '
                '<font name="M">returnedAt</font> renseigné.')]

# ---------------- 4. Web ----------------
story += [PageBreak(), P('4. Le site web', h1),
          P('<b>Ce que j’ai fait.</b> Vite + React 19 + React Router (routes <font name="M">lazy</font>) + TanStack Query, avec '
            'le proxy <font name="M">/api → localhost:3000</font>. Trois pages : liste des objets avec un filtre par catégorie '
            '(boutons radio natifs dans un <font name="M">fieldset</font>), détail avec le bouton « Emprunter », et « Mes prêts » '
            'avec « Rendre ». Après un emprunt ou un retour, <font name="M">useBorrow</font> et <font name="M">useReturn</font> '
            'invalident les clés <font name="M">[\'items\']</font> et <font name="M">[\'loans\']</font> (réussite ou échec). '
            'Chaque code d’erreur est traduit en message clair (409 LOAN_LIMIT → « Vous avez déjà 2 prêts en cours »). '
            'Accessibilité : <font name="M">lang="fr"</font>, lien d’évitement, un <font name="M">label</font> par champ, '
            '<font name="M">:focus-visible</font> marqué, couleurs à fort contraste, <font name="M">role="status"/"alert"</font>.'),
          block('Capture 4.1 : compilation de production', term('$ npm run build\n' + open(C + 'c4_build.txt').read()),
                'Le typage (<font name="M">tsc --noEmit</font>) et la compilation passent ; la page de détail, « Mes prêts » '
                'et la connexion sont des fichiers JS séparés (chargement paresseux).'),
          placeholder('la liste des objets (<font name="M">npm run dev</font>, http://localhost:5173). Légende : « Liste des objets avec le filtre par catégorie ».'),
          Spacer(1, 4),
          placeholder('le message « Vous avez déjà 2 prêts en cours » (connecté en Léa, emprunter un 3<super>e</super> objet).'),
          Spacer(1, 4),
          placeholder('le score Lighthouse d’accessibilité sur <font name="M">npm run build &amp;&amp; npm run preview</font> '
                      '(http://localhost:4173, fenêtre privée, mode Navigation, appareil Mobile). Cible : au moins 90.')]

# ---------------- 5. Mobile ----------------
story += [PageBreak(), P('5. L’application mobile', h1),
          P('<b>Ce que j’ai fait.</b> Expo Router (SDK 58) avec deux écrans, « Objets » (emprunt) et « Mes prêts » (retour), '
            'plus une page de connexion. L’URL de l’API vient de <font name="M">EXPO_PUBLIC_API_URL</font> '
            '(<font name="M">10.0.2.2</font> pour l’émulateur Android, l’IP du poste pour un téléphone réel). '
            'Le client typé ajoute l’en-tête Bearer, applique un délai maximal et traduit le format d’erreur. '
            'Le jeton est conservé dans <b>SecureStore</b> (avec contrôle local de <font name="M">exp</font>) ; chaque réponse '
            'réussie est copiée dans AsyncStorage, et la stratégie « réseau d’abord » ne masque par le cache que les pannes '
            'de transport (réseau, délai), jamais un 401 ou 404. Le bandeau « Hors ligne : données enregistrées le… » '
            'apparaît quand la source est le cache.'),
          block('Capture 5.1 : vérifications du projet mobile', term(open(C + 'c5_build.txt').read()),
                'Le projet se type sans erreur et Metro produit un bundle Hermes Android complet.'),
          placeholder('« Mes prêts » sur téléphone ou émulateur (EXPO_PUBLIC_API_URL réglée, API lancée).'),
          Spacer(1, 4),
          placeholder('le même écran en mode avion, avec le bandeau « Hors ligne » (ouvrir d’abord « Mes prêts » en ligne).')]

# ---------------- 6. Livraison ----------------
story += [PageBreak(), P('6. Tester, conteneuriser, livrer', h1),
          P('<b>Ce que j’ai fait.</b> Tests unitaires Vitest (dont la règle des 2 prêts, le middleware de rôle avec doublure '
            '<font name="M">vi.fn()</font>, les DTO et les schémas) et tests d’intégration Supertest sur PostgreSQL : '
            '<b>201</b> (emprunt), <b>409</b> (ITEM_UNAVAILABLE et LOAN_LIMIT) et <b>403</b> (retour par un autre étudiant), '
            'plus un test de concurrence (deux emprunts simultanés : un 201, un 409). La base passe à PostgreSQL via '
            '<font name="M">@prisma/adapter-pg</font>. Le <font name="M">Dockerfile</font> multi-étapes (build, prod-deps, runtime) '
            'retire npm/npx et s’exécute avec l’utilisateur <font name="M">node</font> ; <font name="M">compose.yaml</font> enchaîne '
            'db (healthcheck) → migrate (<font name="M">service_healthy</font>) → api (<font name="M">service_completed_successfully</font>). '
            'Le workflow GitHub Actions lance lint + typecheck, les tests avec un service PostgreSQL, puis construit l’image '
            '(et l’analyse Trivy en option), avec des actions épinglées par SHA et <font name="M">permissions: contents: read</font>.'),
          block('Capture 6.1 : lint, typecheck et résultat des tests',
                term('$ npm run lint && npm run typecheck\n' + open(C + 'c6_lint.txt').read() + '\n$ npm test\n' +
                     re.sub(r' (tests/(unit|integration)/\S+ > )| \d+ms$', ' ', open(C + 'c6_test.txt').read(), flags=re.M)),
                'Cinq fichiers, <b>31 tests au vert</b> (18 unitaires, 13 d’intégration). Note : sur ma machine d’essai, le moteur de '
                'migration Prisma n’était pas téléchargeable ; la migration a été appliquée avec psql avant les tests, au lieu de '
                '<font name="M">prisma migrate reset</font> du globalSetup. Sur votre poste, <font name="M">npm test</font> fait tout seul.'),
          placeholder('la sortie de <font name="M">docker compose ps -a</font> (db et api « healthy », migrate « Exited (0) »), après '
                      '<font name="M">docker compose up -d --build --wait</font>. Vérifier aussi <font name="M">docker run --rm campuspret-api:dev id</font> → uid=1000(node).'),
          Spacer(1, 4),
          placeholder('le workflow GitHub Actions au vert (jobs lint, test, image), si le projet a été poussé sur GitHub.')]

# ---------------- 7. Questions ----------------
story += [PageBreak(), P('7. Réponses aux quatre questions', h1),
          P('<b>1. Pourquoi 403 et non 401 quand un autre étudiant tente de rendre un objet ?</b><br/>'
            'Le code 401 signifie « je ne sais pas qui vous êtes » : jeton absent, invalide ou expiré. Ici, Yanis est correctement '
            'authentifié, son jeton est valide ; c’est son <i>autorisation</i> qui manque, car le prêt appartient à Léa. '
            'L’API répond donc 403 FORBIDDEN : l’identité est connue, l’action est interdite. Répondre 401 pousserait '
            'à tort le client à redemander une connexion, ce qui ne résoudrait rien.'),
          P('<b>2. Pourquoi l’emprunt doit-il se faire dans une transaction ?</b><br/>'
            'L’emprunt enchaîne des lectures (objet libre ? moins de 2 prêts ?) et une écriture (création du prêt). Sans transaction, '
            'deux requêtes simultanées peuvent lire « libre » toutes les deux, puis créer chacune un prêt : un objet prêté deux fois, '
            'ou un étudiant à trois prêts (situation de compétition). La transaction regroupe ces étapes de façon atomique '
            '(tout ou rien) ; le verrou sur la ligne de l’étudiant et l’index unique partiel en base garantissent en plus que la règle '
            'tient même sous charge. Mon test de concurrence le vérifie : un 201 et un 409.'),
          P('<b>3. Pourquoi le jeton va-t-il dans SecureStore et non dans AsyncStorage ?</b><br/>'
            'AsyncStorage stocke en clair dans un fichier de l’application, lisible sur un appareil rooté et copié dans les '
            'sauvegardes. SecureStore s’appuie sur le Keychain d’iOS et le Keystore d’Android, qui chiffrent la valeur avec une clé '
            'protégée par le matériel. Le jeton donne accès au compte : il doit donc être chiffré. AsyncStorage ne sert qu’au cache de '
            'données non sensibles.'),
          P('<b>4. Qu’apporte l’image Docker par rapport à un lancement avec npm start ?</b><br/>'
            'Reproductibilité : l’image embarque la même version de Node, les mêmes dépendances et le même code partout (poste, CI, '
            'production), alors que <font name="M">npm start</font> dépend de ce qui est installé sur la machine. Elle est aussi plus '
            'sûre et plus légère (build multi-étapes, pas de npm ni d’outils de développement, utilisateur non root, healthcheck) '
            'et se déploie telle quelle, avec sa base et ses migrations orchestrées par Compose.')]

def footer(c, d):
    c.saveState(); c.setFont('S', 7.5); c.setFillColor(colors.grey)
    c.drawString(2 * cm, 1.1 * cm, 'CampusPrêt · TP global'); c.drawRightString(19 * cm, 1.1 * cm, f'{d.page}')
    c.restoreState()

doc = SimpleDocTemplate('compte-rendu.pdf', pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                        topMargin=1.8 * cm, bottomMargin=1.8 * cm, title='CampusPrêt : compte rendu du TP global')
doc.build(story, onFirstPage=footer, onLaterPages=footer)
