(() => {
'use strict';

const CFG = self.LENSY_CONFIG || {};
const KEY = 'lensy_v1';
const SITE = location.origin + location.pathname.replace(/index\.html$/, '');
const TYPES = { daily: 1, weekly: 7, biweekly: 14, monthly: 30, custom: 30 };
const app = document.getElementById('app');
const tabsEl = document.getElementById('tabs');
const modalEl = document.getElementById('modal');

/* ---------- text ---------- */
const TEXT = {
  en: {
    'tab.today': 'Today', 'tab.calendar': 'Calendar', 'tab.lenses': 'Lenses', 'tab.settings': 'Settings',
    'left': 'left', 'days.left': '{n} days left', 'day.left': '1 day left', 'until': 'until {d}',
    'daily.fresh': 'A fresh pair today', 'daily.worn': 'Worn today', 'daily.wornSub': 'Throw this pair away tonight',
    'over': 'Time for a new pair', 'over.eye': 'Replace this lens', 'over.sub': 'This pair has reached its limit',
    'lastday': 'Last day', 'lastday.sub': 'Replace tomorrow',
    'log': 'I’m wearing lenses today', 'logged': 'Worn today', 'undo': 'Tap again to undo',
    'newpair': 'Start a new pair', 'newlens.left': 'New left lens', 'newlens.right': 'New right lens',
    'eye.left': 'Left eye', 'eye.right': 'Right eye',
    'new.title': 'Start a new pair?', 'new.text': 'The countdown restarts from today. Your wear history stays.', 'new.ok': 'Start new pair',
    'cancel': 'Cancel',
    'cal.worn': 'Worn', 'cal.last': 'Last day of this pair', 'cal.until': 'Lasts until {d}', 'cal.ifdaily': ', if you wear them every day',
    'cal.due': 'Due for replacement', 'cal.month': 'This month', 'cal.all': 'All time', 'cal.streak': 'Current streak',
    'n.days': '{n} days', 'n.day': '1 day',
    'cal.prev': 'Previous month', 'cal.next': 'Next month', 'cal.today': 'Today', 'stock.less': 'One less', 'stock.more': 'One more',
    'cal.export': 'Add wear days to calendar', 'cal.google': 'Add reminder to Google Calendar', 'cal.google.eye': 'Add {eye} reminder to Google Calendar',
    'cal.history': 'Recent pairs', 'cal.history.avg': 'Average per pair',
    'ics.worn': 'Contact lenses worn', 'ics.replace': 'Replace contact lenses',
    'lens.schedule': 'Replacement schedule', 'type.daily': 'Daily', 'type.weekly': 'Weekly', 'type.biweekly': '2-week', 'type.monthly': 'Monthly', 'type.custom': 'Custom',
    'lens.days': 'Days per pair', 'lens.days.eye': 'Days per lens', 'lens.dualDetails': 'Different per eye',
    'lens.opened': 'Opened on', 'lens.details': 'Details (optional)', 'f.brand': 'Brand', 'f.power': 'Power', 'f.bc': 'Base curve', 'f.dia': 'Diameter', 'f.notes': 'Notes',
    'ph.notes': 'For dry eyes',
    'set.account': 'Account', 'set.signin': 'Sign in or create account', 'set.signin.note': 'Keeps your data safe and the same on every device.',
    'set.nocloud': 'Accounts are not set up yet. See setup/SETUP.md.',
    'set.data': 'Backup', 'set.export': 'Download my data', 'set.import': 'Restore from backup', 'set.signout': 'Sign out', 'set.delete': 'Delete account',
    'imp.title': 'Restore backup?', 'imp.text': 'This replaces your current lens details, settings and wear history ({n} days) with the backup file.', 'imp.ok': 'Restore', 'imp.bad': 'This file is not a valid LENSY backup.', 'imp.done': 'Backup restored.',
    'set.syncerr': 'Could not sync. LENSY retries when you are online.',
    'set.dual': 'Track each eye separately', 'set.count': 'Count down by', 'count.worn': 'Days worn', 'count.calendar': 'Days since opening',
    'set.count.note': 'Most makers count from the day you open a pair. Ask your optician.',
    'set.reminder': 'Daily reminder', 'set.ask': 'Ask if I wore my lenses', 'set.time': 'Time', 'set.test': 'Send a test notification', 'set.sent': 'Sent. Check your notifications.',
    'rem.cloud': 'Answer Yes or No right from the notification on Android.',
    'rem.local': 'Sign in to get the reminder while the app is closed.',
    'rem.ios': 'On iPhone, add LENSY to your home screen first (Share, then Add to Home Screen) and open it from there.',
    'rem.unsupported': 'This browser can’t show notifications.',
    'rem.blocked': 'Notifications are blocked for LENSY. Allow them in your browser’s site settings, then try again.',
    'rem.fail': 'Could not register this device for reminders. Try again later.',
    'rem.testfail': 'The test could not be sent. Check that notifications are allowed for LENSY.',
    'notif.body': 'Did you wear your lenses today?', 'yes': 'Yes', 'no': 'No',
    'set.language': 'Language', 'lang.auto': 'Automatic', 'set.look': 'Appearance', 'look.auto': 'Automatic', 'look.light': 'Light', 'look.dark': 'Dark',
    'set.erase': 'Erase all data', 'erase.title': 'Erase all data?', 'erase.text': 'This removes your wear history, lens details and settings from this device. It can’t be undone.', 'erase.ok': 'Erase everything',
    'out.title': 'Sign out?', 'out.text': 'Your data stays in your account and is removed from this device.',
    'del.title': 'Delete your account?', 'del.text': 'Your account and everything stored in it are deleted for good.', 'del.ok': 'Delete account', 'del.fail': 'Could not delete the account. Try again later.',
    'foot': 'Follow your optician’s advice on wear time.',
    'w.lead': 'Know when it’s time for a new pair.', 'w.which': 'Which lenses do you wear?', 'w.start': 'Get started', 'w.have': 'I already have an account',
    'a.in': 'Sign in', 'a.up': 'Create account', 'a.reset': 'Reset password', 'a.google': 'Continue with Google', 'a.apple': 'Continue with Apple', 'a.or': 'or',
    'a.email': 'Email', 'a.pass': 'Password', 'a.newpass': 'New password (8 characters or more)',
    'a.toUp': 'Create an account', 'a.toIn': 'I have an account', 'a.forgot': 'Forgot password?', 'a.send': 'Send reset link',
    'a.bad': 'Wrong email or password.', 'a.short': 'Use at least 8 characters.', 'a.invalid': 'Enter a valid email address.',
    'a.confirm': 'Check your inbox and confirm your email, then sign in.', 'a.sent': 'If that address has an account, a reset link is on its way.',
    'a.err': 'Something went wrong. Try again.', 'a.setpass': 'Choose a new password', 'a.save': 'Save password', 'a.saved': 'Password saved.',
    'f.stock': 'Spare pairs at home', 'f.stock.lens': 'Spare lenses at home', 'f.stock.daily': 'Days of lenses at home',
    'stock.n': '{n} spare pairs at home', 'stock.1': '1 spare pair at home', 'stock.0': 'No spare pair at home',
    'stockl.n': '{n} spare lenses at home', 'stockl.1': '1 spare lens at home', 'stockl.0': 'No spare lens at home',
    'stockd.n': 'Lenses for {n} more days', 'stockd.1': 'Lenses for 1 more day', 'stockd.0': 'No lenses left at home',
    'shop.order': 'Order again', 'shop.ad': 'Advertisement. LENSY may earn a commission. Only your lens brand is passed on.',
    'privacy': 'Privacy notice', 'set.privacy': 'Privacy and legal', 'foot.med': 'LENSY is not a medical device and gives no medical advice.',
    'c.title': 'Store your data in your account?',
    'c.text': 'Your wear days and lens details are health-related data. With your permission LENSY stores them in your account, on servers in the EU, only to show them on your devices and to send your reminder. You can withdraw this at any time by deleting your account. You confirm that you are 13 or older.',
    'c.ok': 'I agree', 'c.no': 'No, sign me out'
  },
  nl: {
    'tab.today': 'Vandaag', 'tab.calendar': 'Kalender', 'tab.lenses': 'Lenzen', 'tab.settings': 'Instellingen',
    'left': 'over', 'days.left': 'Nog {n} dagen', 'day.left': 'Nog 1 dag', 'until': 'tot {d}',
    'daily.fresh': 'Vandaag een vers paar', 'daily.worn': 'Vandaag gedragen', 'daily.wornSub': 'Gooi dit paar vanavond weg',
    'over': 'Tijd voor een nieuw paar', 'over.eye': 'Vervang deze lens', 'over.sub': 'Dit paar is aan vervanging toe',
    'lastday': 'Laatste dag', 'lastday.sub': 'Vervang morgen',
    'log': 'Ik draag vandaag lenzen', 'logged': 'Vandaag gedragen', 'undo': 'Tik opnieuw om ongedaan te maken',
    'newpair': 'Nieuw paar starten', 'newlens.left': 'Nieuwe linkerlens', 'newlens.right': 'Nieuwe rechterlens',
    'eye.left': 'Linkeroog', 'eye.right': 'Rechteroog',
    'new.title': 'Nieuw paar starten?', 'new.text': 'Het aftellen begint opnieuw vanaf vandaag. Je geschiedenis blijft bewaard.', 'new.ok': 'Nieuw paar starten',
    'cancel': 'Annuleren',
    'cal.worn': 'Gedragen', 'cal.last': 'Laatste dag van dit paar', 'cal.until': 'Gaat mee tot {d}', 'cal.ifdaily': ', als je ze elke dag draagt',
    'cal.due': 'Aan vervanging toe', 'cal.month': 'Deze maand', 'cal.all': 'Totaal', 'cal.streak': 'Huidige reeks',
    'n.days': '{n} dagen', 'n.day': '1 dag',
    'cal.prev': 'Vorige maand', 'cal.next': 'Volgende maand', 'cal.today': 'Vandaag', 'stock.less': 'Eén minder', 'stock.more': 'Eén meer',
    'cal.export': 'Draagdagen naar agenda', 'cal.google': 'Herinnering in Google Agenda', 'cal.google.eye': 'Herinnering ({eye}) in Google Agenda',
    'cal.history': 'Vorige paren', 'cal.history.avg': 'Gemiddeld per paar',
    'ics.worn': 'Lenzen gedragen', 'ics.replace': 'Lenzen vervangen',
    'lens.schedule': 'Vervangschema', 'type.daily': 'Dag', 'type.weekly': 'Week', 'type.biweekly': '2 weken', 'type.monthly': 'Maand', 'type.custom': 'Aangepast',
    'lens.days': 'Dagen per paar', 'lens.days.eye': 'Dagen per lens', 'lens.dualDetails': 'Verschillend per oog',
    'lens.opened': 'Geopend op', 'lens.details': 'Details (optioneel)', 'f.brand': 'Merk', 'f.power': 'Sterkte', 'f.bc': 'Basiscurve', 'f.dia': 'Diameter', 'f.notes': 'Notities',
    'ph.notes': 'Voor droge ogen',
    'set.account': 'Account', 'set.signin': 'Inloggen of account maken', 'set.signin.note': 'Houdt je gegevens veilig en gelijk op elk toestel.',
    'set.nocloud': 'Accounts zijn nog niet ingesteld. Zie setup/SETUP.md.',
    'set.data': 'Back-up', 'set.export': 'Mijn gegevens downloaden', 'set.import': 'Herstellen uit back-up', 'set.signout': 'Uitloggen', 'set.delete': 'Account verwijderen',
    'imp.title': 'Back-up herstellen?', 'imp.text': 'Dit vervangt je huidige lensgegevens, instellingen en draaggeschiedenis ({n} dagen) door het back-upbestand.', 'imp.ok': 'Herstellen', 'imp.bad': 'Dit bestand is geen geldige LENSY-back-up.', 'imp.done': 'Back-up hersteld.',
    'set.syncerr': 'Synchroniseren lukte niet. LENSY probeert opnieuw zodra je online bent.',
    'set.dual': 'Elk oog apart bijhouden', 'set.count': 'Aftellen op', 'count.worn': 'Draagdagen', 'count.calendar': 'Dagen sinds openen',
    'set.count.note': 'De meeste fabrikanten tellen vanaf de dag van openen. Vraag het je opticien.',
    'set.reminder': 'Dagelijkse herinnering', 'set.ask': 'Vraag of ik lenzen droeg', 'set.time': 'Tijdstip', 'set.test': 'Testmelding sturen', 'set.sent': 'Verstuurd. Kijk bij je meldingen.',
    'rem.cloud': 'Op Android antwoord je met Ja of Nee in de melding zelf.',
    'rem.local': 'Log in om de herinnering ook te krijgen als de app dicht is.',
    'rem.ios': 'Zet LENSY op iPhone eerst op je beginscherm (Deel, dan Zet op beginscherm) en open de app van daaruit.',
    'rem.unsupported': 'Deze browser kan geen meldingen tonen.',
    'rem.blocked': 'Meldingen zijn geblokkeerd voor LENSY. Sta ze toe in de site-instellingen van je browser en probeer opnieuw.',
    'rem.fail': 'Dit toestel kon niet worden aangemeld voor herinneringen. Probeer het later opnieuw.',
    'rem.testfail': 'De testmelding kon niet worden verstuurd. Controleer of meldingen zijn toegestaan voor LENSY.',
    'notif.body': 'Heb je vandaag lenzen gedragen?', 'yes': 'Ja', 'no': 'Nee',
    'set.language': 'Taal', 'lang.auto': 'Automatisch', 'set.look': 'Weergave', 'look.auto': 'Automatisch', 'look.light': 'Licht', 'look.dark': 'Donker',
    'set.erase': 'Alle gegevens wissen', 'erase.title': 'Alle gegevens wissen?', 'erase.text': 'Je draaggeschiedenis, lensgegevens en instellingen worden van dit toestel verwijderd. Dit kan niet ongedaan worden gemaakt.', 'erase.ok': 'Alles wissen',
    'out.title': 'Uitloggen?', 'out.text': 'Je gegevens blijven in je account en worden van dit toestel verwijderd.',
    'del.title': 'Account verwijderen?', 'del.text': 'Je account en alles wat erin is opgeslagen worden definitief verwijderd.', 'del.ok': 'Account verwijderen', 'del.fail': 'Het account kon niet worden verwijderd. Probeer het later opnieuw.',
    'foot': 'Volg het advies van je opticien over de draagtijd.',
    'w.lead': 'Weet wanneer het tijd is voor een nieuw paar.', 'w.which': 'Welke lenzen draag je?', 'w.start': 'Aan de slag', 'w.have': 'Ik heb al een account',
    'a.in': 'Inloggen', 'a.up': 'Account maken', 'a.reset': 'Wachtwoord herstellen', 'a.google': 'Doorgaan met Google', 'a.apple': 'Doorgaan met Apple', 'a.or': 'of',
    'a.email': 'E-mailadres', 'a.pass': 'Wachtwoord', 'a.newpass': 'Nieuw wachtwoord (minstens 8 tekens)',
    'a.toUp': 'Account maken', 'a.toIn': 'Ik heb een account', 'a.forgot': 'Wachtwoord vergeten?', 'a.send': 'Herstellink sturen',
    'a.bad': 'E-mailadres of wachtwoord klopt niet.', 'a.short': 'Gebruik minstens 8 tekens.', 'a.invalid': 'Vul een geldig e-mailadres in.',
    'a.confirm': 'Bevestig je e-mailadres via de mail die we stuurden en log daarna in.', 'a.sent': 'Als er een account bij dat adres hoort, is er een herstellink onderweg.',
    'a.err': 'Er ging iets mis. Probeer het opnieuw.', 'a.setpass': 'Kies een nieuw wachtwoord', 'a.save': 'Wachtwoord opslaan', 'a.saved': 'Wachtwoord opgeslagen.',
    'f.stock': 'Reserveparen in huis', 'f.stock.lens': 'Reservelenzen in huis', 'f.stock.daily': 'Dagen lenzen in huis',
    'stock.n': '{n} reserveparen in huis', 'stock.1': '1 reservepaar in huis', 'stock.0': 'Geen reservepaar in huis',
    'stockl.n': '{n} reservelenzen in huis', 'stockl.1': '1 reservelens in huis', 'stockl.0': 'Geen reservelens in huis',
    'stockd.n': 'Nog lenzen voor {n} dagen', 'stockd.1': 'Nog lenzen voor 1 dag', 'stockd.0': 'Geen lenzen meer in huis',
    'shop.order': 'Opnieuw bestellen', 'shop.ad': 'Advertentie. LENSY kan een commissie krijgen. Alleen je lensmerk wordt doorgegeven.',
    'privacy': 'Privacyverklaring', 'set.privacy': 'Privacy en juridisch', 'foot.med': 'LENSY is geen medisch hulpmiddel en geeft geen medisch advies.',
    'c.title': 'Je gegevens in je account bewaren?',
    'c.text': 'Je draagdagen en lensgegevens zijn gezondheidsgerelateerde gegevens. Met jouw toestemming bewaart LENSY ze in je account, op servers in de EU, enkel om ze op je toestellen te tonen en je herinnering te sturen. Je kan dit altijd intrekken door je account te verwijderen. Je bevestigt dat je 13 jaar of ouder bent.',
    'c.ok': 'Ik ga akkoord', 'c.no': 'Nee, log me uit'
  },
  de: {
    'tab.today': 'Heute', 'tab.calendar': 'Kalender', 'tab.lenses': 'Linsen', 'tab.settings': 'Einstellungen',
    'left': 'übrig', 'days.left': 'Noch {n} Tage', 'day.left': 'Noch 1 Tag', 'until': 'bis {d}',
    'daily.fresh': 'Heute ein frisches Paar', 'daily.worn': 'Heute getragen', 'daily.wornSub': 'Wirf dieses Paar heute Abend weg',
    'over': 'Zeit für ein neues Paar', 'over.eye': 'Diese Linse ersetzen', 'over.sub': 'Dieses Paar ist am Ende',
    'lastday': 'Letzter Tag', 'lastday.sub': 'Morgen ersetzen',
    'log': 'Ich trage heute Linsen', 'logged': 'Heute getragen', 'undo': 'Zum Rückgängigmachen erneut tippen',
    'newpair': 'Neues Paar beginnen', 'newlens.left': 'Neue linke Linse', 'newlens.right': 'Neue rechte Linse',
    'eye.left': 'Linkes Auge', 'eye.right': 'Rechtes Auge',
    'new.title': 'Neues Paar beginnen?', 'new.text': 'Der Countdown beginnt ab heute neu. Dein Tragverlauf bleibt erhalten.', 'new.ok': 'Neues Paar beginnen',
    'cancel': 'Abbrechen',
    'cal.worn': 'Getragen', 'cal.last': 'Letzter Tag dieses Paars', 'cal.until': 'Hält bis {d}', 'cal.ifdaily': ', wenn du sie jeden Tag trägst',
    'cal.due': 'Muss ersetzt werden', 'cal.month': 'Diesen Monat', 'cal.all': 'Insgesamt', 'cal.streak': 'Aktuelle Serie',
    'n.days': '{n} Tage', 'n.day': '1 Tag',
    'cal.prev': 'Vorheriger Monat', 'cal.next': 'Nächster Monat', 'cal.today': 'Heute', 'stock.less': 'Eins weniger', 'stock.more': 'Eins mehr',
    'cal.export': 'Tragetage in den Kalender', 'cal.google': 'Erinnerung in Google Kalender', 'cal.google.eye': 'Erinnerung ({eye}) in Google Kalender',
    'cal.history': 'Letzte Paare', 'cal.history.avg': 'Durchschnitt pro Paar',
    'ics.worn': 'Kontaktlinsen getragen', 'ics.replace': 'Kontaktlinsen ersetzen',
    'lens.schedule': 'Austauschrhythmus', 'type.daily': 'Tag', 'type.weekly': 'Woche', 'type.biweekly': '2 Wochen', 'type.monthly': 'Monat', 'type.custom': 'Eigene',
    'lens.days': 'Tage pro Paar', 'lens.days.eye': 'Tage pro Linse', 'lens.dualDetails': 'Je Auge unterschiedlich',
    'lens.opened': 'Geöffnet am', 'lens.details': 'Details (optional)', 'f.brand': 'Marke', 'f.power': 'Stärke', 'f.bc': 'Basiskurve', 'f.dia': 'Durchmesser', 'f.notes': 'Notizen',
    'ph.notes': 'Für trockene Augen',
    'set.account': 'Konto', 'set.signin': 'Anmelden oder Konto erstellen', 'set.signin.note': 'Hält deine Daten sicher und auf allen Geräten gleich.',
    'set.nocloud': 'Konten sind noch nicht eingerichtet. Siehe setup/SETUP.md.',
    'set.data': 'Sicherung', 'set.export': 'Meine Daten herunterladen', 'set.import': 'Aus Sicherung wiederherstellen', 'set.signout': 'Abmelden', 'set.delete': 'Konto löschen',
    'imp.title': 'Sicherung wiederherstellen?', 'imp.text': 'Dies ersetzt deine aktuellen Linsendaten, Einstellungen und deinen Tragverlauf ({n} Tage) durch die Sicherungsdatei.', 'imp.ok': 'Wiederherstellen', 'imp.bad': 'Diese Datei ist keine gültige LENSY-Sicherung.', 'imp.done': 'Sicherung wiederhergestellt.',
    'set.syncerr': 'Synchronisieren fehlgeschlagen. LENSY versucht es erneut, sobald du online bist.',
    'set.dual': 'Jedes Auge einzeln erfassen', 'set.count': 'Herunterzählen nach', 'count.worn': 'Tragetage', 'count.calendar': 'Tage seit Öffnen',
    'set.count.note': 'Die meisten Hersteller zählen ab dem Tag, an dem du ein Paar öffnest. Frag deinen Optiker.',
    'set.reminder': 'Tägliche Erinnerung', 'set.ask': 'Fragen, ob ich Linsen trug', 'set.time': 'Uhrzeit', 'set.test': 'Testbenachrichtigung senden', 'set.sent': 'Gesendet. Sieh in deinen Benachrichtigungen nach.',
    'rem.cloud': 'Auf Android antwortest du direkt in der Benachrichtigung mit Ja oder Nein.',
    'rem.local': 'Melde dich an, um die Erinnerung auch bei geschlossener App zu erhalten.',
    'rem.ios': 'Füge LENSY auf dem iPhone zuerst zum Home-Bildschirm hinzu (Teilen, dann Zum Home-Bildschirm) und öffne die App von dort.',
    'rem.unsupported': 'Dieser Browser kann keine Benachrichtigungen anzeigen.',
    'rem.blocked': 'Benachrichtigungen für LENSY sind blockiert. Erlaube sie in den Website-Einstellungen deines Browsers und versuche es erneut.',
    'rem.fail': 'Dieses Gerät konnte nicht für Erinnerungen angemeldet werden. Versuche es später erneut.',
    'rem.testfail': 'Die Testbenachrichtigung konnte nicht gesendet werden. Prüfe, ob Benachrichtigungen für LENSY erlaubt sind.',
    'notif.body': 'Hast du heute Linsen getragen?', 'yes': 'Ja', 'no': 'Nein',
    'set.language': 'Sprache', 'lang.auto': 'Automatisch', 'set.look': 'Darstellung', 'look.auto': 'Automatisch', 'look.light': 'Hell', 'look.dark': 'Dunkel',
    'set.erase': 'Alle Daten löschen', 'erase.title': 'Alle Daten löschen?', 'erase.text': 'Dein Tragverlauf, deine Linsendaten und Einstellungen werden von diesem Gerät entfernt. Das kann nicht rückgängig gemacht werden.', 'erase.ok': 'Alles löschen',
    'out.title': 'Abmelden?', 'out.text': 'Deine Daten bleiben in deinem Konto und werden von diesem Gerät entfernt.',
    'del.title': 'Konto löschen?', 'del.text': 'Dein Konto und alles, was darin gespeichert ist, wird endgültig gelöscht.', 'del.ok': 'Konto löschen', 'del.fail': 'Das Konto konnte nicht gelöscht werden. Versuche es später erneut.',
    'foot': 'Halte dich bei der Tragezeit an den Rat deines Optikers.',
    'w.lead': 'Wisse, wann es Zeit für ein neues Paar ist.', 'w.which': 'Welche Linsen trägst du?', 'w.start': 'Los geht’s', 'w.have': 'Ich habe schon ein Konto',
    'a.in': 'Anmelden', 'a.up': 'Konto erstellen', 'a.reset': 'Passwort zurücksetzen', 'a.google': 'Weiter mit Google', 'a.apple': 'Weiter mit Apple', 'a.or': 'oder',
    'a.email': 'E-Mail', 'a.pass': 'Passwort', 'a.newpass': 'Neues Passwort (mindestens 8 Zeichen)',
    'a.toUp': 'Konto erstellen', 'a.toIn': 'Ich habe ein Konto', 'a.forgot': 'Passwort vergessen?', 'a.send': 'Link zum Zurücksetzen senden',
    'a.bad': 'E-Mail oder Passwort ist falsch.', 'a.short': 'Verwende mindestens 8 Zeichen.', 'a.invalid': 'Gib eine gültige E-Mail-Adresse ein.',
    'a.confirm': 'Bestätige deine E-Mail-Adresse über die Mail, die wir geschickt haben, und melde dich dann an.', 'a.sent': 'Falls zu dieser Adresse ein Konto gehört, ist ein Link zum Zurücksetzen unterwegs.',
    'a.err': 'Etwas ist schiefgelaufen. Versuche es erneut.', 'a.setpass': 'Wähle ein neues Passwort', 'a.save': 'Passwort speichern', 'a.saved': 'Passwort gespeichert.',
    'f.stock': 'Ersatzpaare zu Hause', 'f.stock.lens': 'Ersatzlinsen zu Hause', 'f.stock.daily': 'Linsentage zu Hause',
    'stock.n': '{n} Ersatzpaare zu Hause', 'stock.1': '1 Ersatzpaar zu Hause', 'stock.0': 'Kein Ersatzpaar zu Hause',
    'stockl.n': '{n} Ersatzlinsen zu Hause', 'stockl.1': '1 Ersatzlinse zu Hause', 'stockl.0': 'Keine Ersatzlinse zu Hause',
    'stockd.n': 'Linsen für noch {n} Tage', 'stockd.1': 'Linsen für noch 1 Tag', 'stockd.0': 'Keine Linsen mehr zu Hause',
    'shop.order': 'Nachbestellen', 'shop.ad': 'Werbung. LENSY erhält eventuell eine Provision. Nur deine Linsenmarke wird weitergegeben.',
    'privacy': 'Datenschutzerklärung', 'set.privacy': 'Datenschutz und Rechtliches', 'foot.med': 'LENSY ist kein Medizinprodukt und gibt keinen medizinischen Rat.',
    'c.title': 'Deine Daten in deinem Konto speichern?',
    'c.text': 'Deine Tragetage und Linsendaten sind gesundheitsbezogene Daten. Mit deiner Erlaubnis speichert LENSY sie in deinem Konto, auf Servern in der EU, nur um sie auf deinen Geräten anzuzeigen und dir deine Erinnerung zu senden. Du kannst das jederzeit widerrufen, indem du dein Konto löschst. Du bestätigst, dass du mindestens 13 Jahre alt bist.',
    'c.ok': 'Ich stimme zu', 'c.no': 'Nein, abmelden'
  },
  fr: {
    'tab.today': 'Aujourd’hui', 'tab.calendar': 'Calendrier', 'tab.lenses': 'Lentilles', 'tab.settings': 'Réglages',
    'left': 'restant', 'days.left': 'Encore {n} jours', 'day.left': 'Encore 1 jour', 'until': 'jusqu’au {d}',
    'daily.fresh': 'Une paire neuve aujourd’hui', 'daily.worn': 'Portées aujourd’hui', 'daily.wornSub': 'Jette cette paire ce soir',
    'over': 'Il est temps de changer de paire', 'over.eye': 'Remplace cette lentille', 'over.sub': 'Cette paire a atteint sa limite',
    'lastday': 'Dernier jour', 'lastday.sub': 'À remplacer demain',
    'log': 'Je porte mes lentilles aujourd’hui', 'logged': 'Portées aujourd’hui', 'undo': 'Touche à nouveau pour annuler',
    'newpair': 'Commencer une nouvelle paire', 'newlens.left': 'Nouvelle lentille gauche', 'newlens.right': 'Nouvelle lentille droite',
    'eye.left': 'Œil gauche', 'eye.right': 'Œil droit',
    'new.title': 'Commencer une nouvelle paire ?', 'new.text': 'Le décompte repart d’aujourd’hui. Ton historique est conservé.', 'new.ok': 'Commencer une nouvelle paire',
    'cancel': 'Annuler',
    'cal.worn': 'Portées', 'cal.last': 'Dernier jour de cette paire', 'cal.until': 'Tient jusqu’au {d}', 'cal.ifdaily': ', si tu les portes tous les jours',
    'cal.due': 'À remplacer', 'cal.month': 'Ce mois-ci', 'cal.all': 'Au total', 'cal.streak': 'Série en cours',
    'n.days': '{n} jours', 'n.day': '1 jour',
    'cal.prev': 'Mois précédent', 'cal.next': 'Mois suivant', 'cal.today': 'Aujourd’hui', 'stock.less': 'Un de moins', 'stock.more': 'Un de plus',
    'cal.export': 'Ajouter les jours portés à l’agenda', 'cal.google': 'Rappel dans Google Agenda', 'cal.google.eye': 'Rappel ({eye}) dans Google Agenda',
    'cal.history': 'Paires précédentes', 'cal.history.avg': 'Moyenne par paire',
    'ics.worn': 'Lentilles portées', 'ics.replace': 'Remplacer les lentilles',
    'lens.schedule': 'Rythme de remplacement', 'type.daily': 'Jour', 'type.weekly': 'Semaine', 'type.biweekly': '2 semaines', 'type.monthly': 'Mois', 'type.custom': 'Autre',
    'lens.days': 'Jours par paire', 'lens.days.eye': 'Jours par lentille', 'lens.dualDetails': 'Différent par œil',
    'lens.opened': 'Ouverte le', 'lens.details': 'Détails (facultatif)', 'f.brand': 'Marque', 'f.power': 'Puissance', 'f.bc': 'Rayon de courbure', 'f.dia': 'Diamètre', 'f.notes': 'Notes',
    'ph.notes': 'Pour les yeux secs',
    'set.account': 'Compte', 'set.signin': 'Se connecter ou créer un compte', 'set.signin.note': 'Garde tes données en sécurité et identiques sur tous tes appareils.',
    'set.nocloud': 'Les comptes ne sont pas encore configurés. Voir setup/SETUP.md.',
    'set.data': 'Sauvegarde', 'set.export': 'Télécharger mes données', 'set.import': 'Restaurer une sauvegarde', 'set.signout': 'Se déconnecter', 'set.delete': 'Supprimer le compte',
    'imp.title': 'Restaurer la sauvegarde ?', 'imp.text': 'Cela remplace tes détails de lentilles, réglages et historique ({n} jours) par le fichier de sauvegarde.', 'imp.ok': 'Restaurer', 'imp.bad': 'Ce fichier n’est pas une sauvegarde LENSY valide.', 'imp.done': 'Sauvegarde restaurée.',
    'set.syncerr': 'La synchronisation a échoué. LENSY réessaie dès que tu es en ligne.',
    'set.dual': 'Suivre chaque œil séparément', 'set.count': 'Décompter selon', 'count.worn': 'Jours portés', 'count.calendar': 'Jours depuis l’ouverture',
    'set.count.note': 'La plupart des fabricants comptent à partir du jour où tu ouvres une paire. Demande à ton opticien.',
    'set.reminder': 'Rappel quotidien', 'set.ask': 'Me demander si j’ai porté mes lentilles', 'set.time': 'Heure', 'set.test': 'Envoyer une notification test', 'set.sent': 'Envoyée. Regarde tes notifications.',
    'rem.cloud': 'Sur Android, réponds Oui ou Non directement dans la notification.',
    'rem.local': 'Connecte-toi pour recevoir le rappel même quand l’app est fermée.',
    'rem.ios': 'Sur iPhone, ajoute d’abord LENSY à l’écran d’accueil (Partager, puis Sur l’écran d’accueil) et ouvre l’app depuis là.',
    'rem.unsupported': 'Ce navigateur ne peut pas afficher de notifications.',
    'rem.blocked': 'Les notifications sont bloquées pour LENSY. Autorise-les dans les réglages du site de ton navigateur, puis réessaie.',
    'rem.fail': 'Impossible d’inscrire cet appareil aux rappels. Réessaie plus tard.',
    'rem.testfail': 'La notification test n’a pas pu être envoyée. Vérifie que les notifications sont autorisées pour LENSY.',
    'notif.body': 'As-tu porté tes lentilles aujourd’hui ?', 'yes': 'Oui', 'no': 'Non',
    'set.language': 'Langue', 'lang.auto': 'Automatique', 'set.look': 'Apparence', 'look.auto': 'Automatique', 'look.light': 'Clair', 'look.dark': 'Sombre',
    'set.erase': 'Effacer toutes les données', 'erase.title': 'Effacer toutes les données ?', 'erase.text': 'Ton historique, les détails de tes lentilles et tes réglages seront supprimés de cet appareil. C’est irréversible.', 'erase.ok': 'Tout effacer',
    'out.title': 'Se déconnecter ?', 'out.text': 'Tes données restent dans ton compte et sont supprimées de cet appareil.',
    'del.title': 'Supprimer ton compte ?', 'del.text': 'Ton compte et tout ce qu’il contient sont supprimés définitivement.', 'del.ok': 'Supprimer le compte', 'del.fail': 'Le compte n’a pas pu être supprimé. Réessaie plus tard.',
    'foot': 'Suis les conseils de ton opticien sur la durée de port.',
    'w.lead': 'Sache quand il est temps de changer de paire.', 'w.which': 'Quelles lentilles portes-tu ?', 'w.start': 'Commencer', 'w.have': 'J’ai déjà un compte',
    'a.in': 'Se connecter', 'a.up': 'Créer un compte', 'a.reset': 'Réinitialiser le mot de passe', 'a.google': 'Continuer avec Google', 'a.apple': 'Continuer avec Apple', 'a.or': 'ou',
    'a.email': 'E-mail', 'a.pass': 'Mot de passe', 'a.newpass': 'Nouveau mot de passe (8 caractères ou plus)',
    'a.toUp': 'Créer un compte', 'a.toIn': 'J’ai un compte', 'a.forgot': 'Mot de passe oublié ?', 'a.send': 'Envoyer le lien',
    'a.bad': 'E-mail ou mot de passe incorrect.', 'a.short': 'Utilise au moins 8 caractères.', 'a.invalid': 'Saisis une adresse e-mail valide.',
    'a.confirm': 'Confirme ton adresse e-mail via le mail que nous t’avons envoyé, puis connecte-toi.', 'a.sent': 'Si un compte existe pour cette adresse, un lien de réinitialisation est en route.',
    'a.err': 'Une erreur s’est produite. Réessaie.', 'a.setpass': 'Choisis un nouveau mot de passe', 'a.save': 'Enregistrer le mot de passe', 'a.saved': 'Mot de passe enregistré.',
    'f.stock': 'Paires de réserve à la maison', 'f.stock.lens': 'Lentilles de réserve à la maison', 'f.stock.daily': 'Jours de lentilles à la maison',
    'stock.n': '{n} paires de réserve à la maison', 'stock.1': '1 paire de réserve à la maison', 'stock.0': 'Aucune paire de réserve à la maison',
    'stockl.n': '{n} lentilles de réserve à la maison', 'stockl.1': '1 lentille de réserve à la maison', 'stockl.0': 'Aucune lentille de réserve à la maison',
    'stockd.n': 'Des lentilles pour encore {n} jours', 'stockd.1': 'Des lentilles pour encore 1 jour', 'stockd.0': 'Plus de lentilles à la maison',
    'shop.order': 'Commander à nouveau', 'shop.ad': 'Publicité. LENSY peut toucher une commission. Seule la marque de tes lentilles est transmise.',
    'privacy': 'Politique de confidentialité', 'set.privacy': 'Confidentialité et mentions légales', 'foot.med': 'LENSY n’est pas un dispositif médical et ne donne aucun avis médical.',
    'c.title': 'Conserver tes données dans ton compte ?',
    'c.text': 'Tes jours de port et les détails de tes lentilles sont des données liées à la santé. Avec ton accord, LENSY les conserve dans ton compte, sur des serveurs situés dans l’UE, uniquement pour les afficher sur tes appareils et t’envoyer ton rappel. Tu peux retirer ton accord à tout moment en supprimant ton compte. Tu confirmes avoir 13 ans ou plus.',
    'c.ok': 'J’accepte', 'c.no': 'Non, me déconnecter'
  },
  es: {
    'tab.today': 'Hoy', 'tab.calendar': 'Calendario', 'tab.lenses': 'Lentillas', 'tab.settings': 'Ajustes',
    'left': 'restante', 'days.left': 'Quedan {n} días', 'day.left': 'Queda 1 día', 'until': 'hasta el {d}',
    'daily.fresh': 'Un par nuevo hoy', 'daily.worn': 'Usadas hoy', 'daily.wornSub': 'Tira este par esta noche',
    'over': 'Toca un par nuevo', 'over.eye': 'Cambia esta lentilla', 'over.sub': 'Este par ha llegado a su límite',
    'lastday': 'Último día', 'lastday.sub': 'Cámbialas mañana',
    'log': 'Hoy llevo lentillas', 'logged': 'Usadas hoy', 'undo': 'Toca otra vez para deshacer',
    'newpair': 'Empezar un par nuevo', 'newlens.left': 'Nueva lentilla izquierda', 'newlens.right': 'Nueva lentilla derecha',
    'eye.left': 'Ojo izquierdo', 'eye.right': 'Ojo derecho',
    'new.title': '¿Empezar un par nuevo?', 'new.text': 'La cuenta atrás vuelve a empezar hoy. Tu historial se conserva.', 'new.ok': 'Empezar un par nuevo',
    'cancel': 'Cancelar',
    'cal.worn': 'Usadas', 'cal.last': 'Último día de este par', 'cal.until': 'Duran hasta el {d}', 'cal.ifdaily': ', si las llevas todos los días',
    'cal.due': 'Toca cambiarlas', 'cal.month': 'Este mes', 'cal.all': 'En total', 'cal.streak': 'Racha actual',
    'n.days': '{n} días', 'n.day': '1 día',
    'cal.prev': 'Mes anterior', 'cal.next': 'Mes siguiente', 'cal.today': 'Hoy', 'stock.less': 'Uno menos', 'stock.more': 'Uno más',
    'cal.export': 'Añadir días de uso al calendario', 'cal.google': 'Recordatorio en Google Calendar', 'cal.google.eye': 'Recordatorio ({eye}) en Google Calendar',
    'cal.history': 'Pares anteriores', 'cal.history.avg': 'Media por par',
    'ics.worn': 'Lentillas usadas', 'ics.replace': 'Cambiar lentillas',
    'lens.schedule': 'Frecuencia de cambio', 'type.daily': 'Día', 'type.weekly': 'Semana', 'type.biweekly': '2 semanas', 'type.monthly': 'Mes', 'type.custom': 'Otro',
    'lens.days': 'Días por par', 'lens.days.eye': 'Días por lentilla', 'lens.dualDetails': 'Diferente por ojo',
    'lens.opened': 'Abiertas el', 'lens.details': 'Detalles (opcional)', 'f.brand': 'Marca', 'f.power': 'Graduación', 'f.bc': 'Curva base', 'f.dia': 'Diámetro', 'f.notes': 'Notas',
    'ph.notes': 'Para ojo seco',
    'set.account': 'Cuenta', 'set.signin': 'Iniciar sesión o crear cuenta', 'set.signin.note': 'Mantiene tus datos seguros e iguales en todos tus dispositivos.',
    'set.nocloud': 'Las cuentas aún no están configuradas. Consulta setup/SETUP.md.',
    'set.data': 'Copia de seguridad', 'set.export': 'Descargar mis datos', 'set.import': 'Restaurar copia de seguridad', 'set.signout': 'Cerrar sesión', 'set.delete': 'Eliminar cuenta',
    'imp.title': '¿Restaurar copia de seguridad?', 'imp.text': 'Esto reemplaza tus datos de lentillas, ajustes e historial ({n} días) por el archivo de copia de seguridad.', 'imp.ok': 'Restaurar', 'imp.bad': 'Este archivo no es una copia de seguridad válida de LENSY.', 'imp.done': 'Copia de seguridad restaurada.',
    'set.syncerr': 'No se pudo sincronizar. LENSY lo vuelve a intentar cuando tengas conexión.',
    'set.dual': 'Seguir cada ojo por separado', 'set.count': 'Contar por', 'count.worn': 'Días de uso', 'count.calendar': 'Días desde que se abrieron',
    'set.count.note': 'La mayoría de los fabricantes cuentan desde el día en que abres un par. Pregunta a tu óptico.',
    'set.reminder': 'Recordatorio diario', 'set.ask': 'Preguntar si llevé lentillas', 'set.time': 'Hora', 'set.test': 'Enviar notificación de prueba', 'set.sent': 'Enviada. Mira tus notificaciones.',
    'rem.cloud': 'En Android puedes responder Sí o No desde la propia notificación.',
    'rem.local': 'Inicia sesión para recibir el recordatorio aunque la app esté cerrada.',
    'rem.ios': 'En iPhone, primero añade LENSY a la pantalla de inicio (Compartir y luego Añadir a pantalla de inicio) y ábrela desde ahí.',
    'rem.unsupported': 'Este navegador no puede mostrar notificaciones.',
    'rem.blocked': 'Las notificaciones de LENSY están bloqueadas. Permítelas en los ajustes del sitio de tu navegador y vuelve a intentarlo.',
    'rem.fail': 'No se pudo registrar este dispositivo para los recordatorios. Inténtalo más tarde.',
    'rem.testfail': 'No se pudo enviar la notificación de prueba. Comprueba que las notificaciones de LENSY están permitidas.',
    'notif.body': '¿Has llevado lentillas hoy?', 'yes': 'Sí', 'no': 'No',
    'set.language': 'Idioma', 'lang.auto': 'Automático', 'set.look': 'Aspecto', 'look.auto': 'Automático', 'look.light': 'Claro', 'look.dark': 'Oscuro',
    'set.erase': 'Borrar todos los datos', 'erase.title': '¿Borrar todos los datos?', 'erase.text': 'Se eliminarán de este dispositivo tu historial, los datos de tus lentillas y tus ajustes. No se puede deshacer.', 'erase.ok': 'Borrarlo todo',
    'out.title': '¿Cerrar sesión?', 'out.text': 'Tus datos se quedan en tu cuenta y se eliminan de este dispositivo.',
    'del.title': '¿Eliminar tu cuenta?', 'del.text': 'Tu cuenta y todo lo que contiene se eliminan para siempre.', 'del.ok': 'Eliminar cuenta', 'del.fail': 'No se pudo eliminar la cuenta. Inténtalo más tarde.',
    'foot': 'Sigue los consejos de tu óptico sobre el tiempo de uso.',
    'w.lead': 'Sabe cuándo toca un par nuevo.', 'w.which': '¿Qué lentillas llevas?', 'w.start': 'Empezar', 'w.have': 'Ya tengo una cuenta',
    'a.in': 'Iniciar sesión', 'a.up': 'Crear cuenta', 'a.reset': 'Restablecer contraseña', 'a.google': 'Continuar con Google', 'a.apple': 'Continuar con Apple', 'a.or': 'o',
    'a.email': 'Correo electrónico', 'a.pass': 'Contraseña', 'a.newpass': 'Nueva contraseña (8 caracteres o más)',
    'a.toUp': 'Crear una cuenta', 'a.toIn': 'Tengo una cuenta', 'a.forgot': '¿Has olvidado la contraseña?', 'a.send': 'Enviar enlace',
    'a.bad': 'Correo o contraseña incorrectos.', 'a.short': 'Usa al menos 8 caracteres.', 'a.invalid': 'Introduce un correo electrónico válido.',
    'a.confirm': 'Confirma tu correo con el mensaje que te hemos enviado y luego inicia sesión.', 'a.sent': 'Si esa dirección tiene una cuenta, te hemos enviado un enlace para restablecerla.',
    'a.err': 'Algo ha fallado. Inténtalo de nuevo.', 'a.setpass': 'Elige una nueva contraseña', 'a.save': 'Guardar contraseña', 'a.saved': 'Contraseña guardada.',
    'f.stock': 'Pares de repuesto en casa', 'f.stock.lens': 'Lentillas de repuesto en casa', 'f.stock.daily': 'Días de lentillas en casa',
    'stock.n': '{n} pares de repuesto en casa', 'stock.1': '1 par de repuesto en casa', 'stock.0': 'Ningún par de repuesto en casa',
    'stockl.n': '{n} lentillas de repuesto en casa', 'stockl.1': '1 lentilla de repuesto en casa', 'stockl.0': 'Ninguna lentilla de repuesto en casa',
    'stockd.n': 'Lentillas para {n} días más', 'stockd.1': 'Lentillas para 1 día más', 'stockd.0': 'No quedan lentillas en casa',
    'shop.order': 'Volver a pedir', 'shop.ad': 'Publicidad. LENSY puede recibir una comisión. Solo se comparte la marca de tus lentillas.',
    'privacy': 'Aviso de privacidad', 'set.privacy': 'Privacidad y aviso legal', 'foot.med': 'LENSY no es un producto sanitario y no da consejo médico.',
    'c.title': '¿Guardar tus datos en tu cuenta?',
    'c.text': 'Tus días de uso y los datos de tus lentillas son datos relacionados con la salud. Con tu permiso, LENSY los guarda en tu cuenta, en servidores de la UE, solo para mostrarlos en tus dispositivos y enviarte tu recordatorio. Puedes retirar este permiso en cualquier momento eliminando tu cuenta. Confirmas que tienes 13 años o más.',
    'c.ok': 'Acepto', 'c.no': 'No, cerrar sesión'
  }
};
const LANGS = ['nl', 'en', 'de', 'fr', 'es'];
const LANG_NAME = { nl: 'Nederlands', en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español' };
const LOCALE = { nl: 'nl-BE', en: 'en-GB', de: 'de-DE', fr: 'fr-BE', es: 'es-ES' };
// The first of the device's preferred languages that LENSY speaks; English otherwise.
function systemLang() {
  const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (const l of list) { const c = String(l).slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; }
  return 'en';
}
function lang() { return LANGS.includes(S.lang) ? S.lang : systemLang(); }
function locale() { return LOCALE[lang()]; }
function t(k, v) {
  let s = TEXT[lang()][k]; if (s == null) s = TEXT.en[k] || k;
  return v ? s.replace(/\{(\w+)\}/g, (_, n) => v[n]) : s;
}

/* ---------- dates (always local time) ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const fmt = (s, o) => new Intl.DateTimeFormat(locale(), o).format(parse(s));
const fmtShort = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nDays = n => n === 1 ? t('n.day') : t('n.days', { n });

/* ---------- state ---------- */
const DETAIL_FIELDS = ['brand', 'power', 'bc', 'dia', 'notes'];
function blankEye() { return { type: 'monthly', days: 30, start: today(), stock: null, brand: '', power: '', bc: '', dia: '', notes: '' }; }
function defaults() {
  return { eyes: { left: blankEye(), right: blankEye() }, dual: false, dualDetails: false, log: {}, history: [], count: 'worn', notif: { on: false, time: '20:00' },
    theme: 'auto', lang: 'auto', onboarded: false, updated: 0, uid: null, fresh: false, ops: [], consent: null };
}
function eyeMax(e) {
  if (e && e.type === 'custom') return Number.isInteger(e.days) && e.days >= 2 && e.days <= 365 ? e.days : 30;
  return (e && TYPES[e.type]) || 30;
}
function eyeDetailsEmpty(e) { return !e || DETAIL_FIELDS.every(k => !e[k]); }
function copyEyeDetails(from, to) { DETAIL_FIELDS.forEach(k => { to[k] = from[k]; }); }
function cleanEye(e) {
  const b = blankEye(); if (!e || typeof e !== 'object') return b;
  if (TYPES[e.type]) b.type = e.type;
  if (Number.isInteger(e.days) && e.days >= 2 && e.days <= 365) b.days = e.days;
  if (isDate(e.start) && e.start <= addDays(today(), 1)) b.start = e.start;
  if (Number.isInteger(e.stock) && e.stock >= 0 && e.stock <= 999) b.stock = e.stock;
  DETAIL_FIELDS.forEach(k => { if (typeof e[k] === 'string') b[k] = e[k].slice(0, 120); });
  return b;
}
function cleanHistory(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => x && isDate(x.start) && isDate(x.end) && Number.isInteger(x.worn) && x.worn >= 0 && x.worn <= 999)
    .slice(-20)
    .map(x => ({ side: x.side === 'left' || x.side === 'right' ? x.side : 'both', start: x.start, end: x.end, worn: x.worn, max: Number.isInteger(x.max) && x.max >= 1 && x.max <= 365 ? x.max : 30 }));
}
// Copies only known, well-formed settings from untrusted input (storage or server) onto d.
function applySettings(raw, d) {
  d = d || S; if (!raw || typeof raw !== 'object') return d;
  d.eyes = { left: cleanEye(raw.eyes && raw.eyes.left), right: cleanEye(raw.eyes && raw.eyes.right) };
  d.dual = !!raw.dual;
  d.dualDetails = !!raw.dualDetails;
  d.history = cleanHistory(raw.history);
  d.count = raw.count === 'calendar' ? 'calendar' : 'worn';
  d.notif = { on: !!(raw.notif && raw.notif.on), time: raw.notif && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.notif.time || '') ? raw.notif.time : '20:00' };
  d.theme = raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'auto';
  d.lang = LANGS.includes(raw.lang) ? raw.lang : 'auto';
  return d;
}
function settingsBlob() { return { eyes: S.eyes, dual: S.dual, dualDetails: S.dualDetails, history: S.history, count: S.count, notif: S.notif, theme: S.theme, lang: S.lang, onboarded: S.onboarded }; }
function load() {
  const d = defaults(); let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!raw || typeof raw !== 'object') return d;
  applySettings(raw, d);
  if (raw.log && typeof raw.log === 'object') Object.keys(raw.log).forEach(k => { if (isDate(k) && raw.log[k]) d.log[k] = true; });
  d.onboarded = raw.onboarded !== false;
  d.updated = Number(raw.updated) || 0;
  d.uid = typeof raw.uid === 'string' ? raw.uid : null;
  d.fresh = !!raw.fresh;
  d.consent = typeof raw.consent === 'string' && !isNaN(Date.parse(raw.consent)) ? raw.consent : null;
  if (Array.isArray(raw.ops)) d.ops = raw.ops.filter(o => o && isDate(o.d)).map(o => ({ d: o.d, on: !!o.on }));
  return d;
}
let S = load();
const ui = { tab: 'today', side: 'left', detailSide: 'left', month: null, modal: null, msg: '', sent: false, syncErr: false, impMsg: '', impErr: false };
let ringPrev = {};

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  mirror();
}
function setSyncErr(on) {
  if (ui.syncErr !== on) { ui.syncErr = on; softRender(); }
}
// A settings change: remember when, save, and send to the account if signed in.
let pushTimer = 0;
function touch() {
  S.updated = Date.now(); persist();
  if (sb && user) { clearTimeout(pushTimer); pushTimer = setTimeout(() => pushSettings().then(() => setSyncErr(false), () => setSyncErr(true)), 700); }
}

/* ---------- lens maths ---------- */
const sides = () => S.dual ? ['left', 'right'] : ['left'];
function stats(side) {
  const eye = S.eyes[side], max = eyeMax(eye), td = today(), wornToday = !!S.log[td];
  const r = { type: eye.type, max, daily: eye.type === 'daily', last: null, tone: 'ok', lastToday: false, over: false };
  if (r.daily) { r.used = wornToday ? 1 : 0; r.left = 1 - r.used; r.frac = r.left; return r; }
  if (S.count === 'calendar') {
    r.used = Math.max(0, diffDays(eye.start, td));
    r.over = r.used >= max;
    if (!r.over) {
      r.last = addDays(eye.start, max - 1);
      r.lastToday = r.last === td;
    }
  } else {
    r.used = Object.keys(S.log).filter(d => d >= eye.start && d <= td).length;
    r.lastToday = r.used === max && wornToday;
    r.over = r.used > max || (r.used === max && !wornToday);
    if (r.used < max) r.last = addDays(td, max - r.used - (wornToday ? 0 : 1));
  }
  r.left = Math.max(0, max - r.used);
  r.frac = r.left / max;
  r.tone = r.over ? 'over' : (r.lastToday || r.frac <= .25) ? 'warn' : 'ok';
  return r;
}
function streak() {
  let d = today(), n = 0;
  if (!S.log[d]) d = addDays(d, -1);
  while (S.log[d]) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------- stock and reordering ---------- */
function stockLow(side) { const e = S.eyes[side]; return e.stock != null && e.stock <= (e.type === 'daily' ? 10 : 1); }
function stockText(side) {
  const e = S.eyes[side], n = e.stock, k = e.type === 'daily' ? 'stockd' : S.dual ? 'stockl' : 'stock';
  return (S.dual ? t('eye.' + side) + ': ' : '') + t(k + '.' + (n === 0 ? '0' : n === 1 ? '1' : 'n'), { n });
}
// Link to the shop set in config.js. Only the brand name goes into the address, and only when tapped.
function shopLink(side) {
  const u = CFG.shopUrl, brand = (S.eyes[side].brand || '').trim();
  if (typeof u !== 'string' || !/^https:\/\/[^\s"'<>]+$/.test(u) || u.indexOf('{brand}') < 0 || !brand) return '';
  return esc(u.replace('{brand}', encodeURIComponent(brand)));
}
function shopBlock(side) {
  const link = shopLink(side); if (!link) return '';
  return `<a class="link" href="${link}" target="_blank" rel="sponsored noopener noreferrer">${S.dual ? t('eye.' + side) + ': ' : ''}${t('shop.order')}</a>`;
}

/* ---------- pieces ---------- */
function ring(id, st, big) {
  const size = big ? 232 : 138, sw = big ? 22 : 15, r = (size - sw) / 2, C = 2 * Math.PI * r, c = size / 2, pct = Math.round(st.frac * 100);
  return `<div class="ring ${big ? 'lg' : 'sm'} ${st.tone}" role="img" aria-label="${pct}% ${t('left')}">`
    + `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`
    + `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient></defs>`
    + `<circle class="track" cx="${c}" cy="${c}" r="${r}" fill="none" stroke-width="${sw}"/>`
    + `<circle class="prog${st.frac <= 0 ? ' empty' : ''}" data-ring="${id}" data-frac="${st.frac}" data-c="${C}" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="url(#g-${id})" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>`
    + `</svg><div class="ring-c round"><strong>${pct}<small>%</small></strong><span>${t('left')}</span></div></div>`;
}
function say(st, side) {
  let b, s = '', cls = '';
  if (st.daily) { b = t(st.used ? 'daily.worn' : 'daily.fresh'); s = st.used ? t('daily.wornSub') : ''; }
  else if (st.over) { b = t(side ? 'over.eye' : 'over'); s = side ? '' : t('over.sub'); cls = 'over'; }
  else if (st.lastToday) { b = t('lastday'); s = t('lastday.sub'); cls = 'warn'; }
  else { b = st.left === 1 ? t('day.left') : t('days.left', { n: st.left }); s = t('until', { d: fmtShort(st.last) }); cls = st.tone === 'warn' ? 'warn' : ''; }
  return `<p class="say ${cls}"><b>${b}</b>${s ? `<span>${s}</span>` : ''}</p>`;
}
const seg = (act, opts, cur, extra) => `<div class="seg ${extra || ''}" role="group">` + opts.map(o => `<button data-act="${act}" data-val="${o[0]}" aria-pressed="${o[0] === cur}">${o[1]}</button>`).join('') + '</div>';
const sw = (act, on, label) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}"></button>`;
const head = (title, sub) => `<header class="head">${sub ? `<p class="date">${sub}</p>` : ''}<h1>${title}</h1></header>`;
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const MINUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
const typeSeg = cur => seg('type', Object.keys(TYPES).map(k => [k, t('type.' + k)]), cur);
const daysRow = e => e.type !== 'custom' ? '' : `<label class="row"><span class="k">${t(S.dual ? 'lens.days.eye' : 'lens.days')}</span><input type="number" inputmode="numeric" min="2" max="365" data-field="days" value="${eyeMax(e)}"></label>`;
const openedRow = e => e.type === 'daily' ? '' : `<label class="row"><span class="k">${t('lens.opened')}</span><input type="date" data-field="start" value="${e.start}" max="${today()}"></label>`;

/* ---------- views ---------- */
function vWelcome() {
  const e = S.eyes.left;
  return `<section class="welcome"><img src="icon-192.png" alt="" width="84" height="84"><h1>LENSY</h1><p class="lead">${t('w.lead')}</p>`
    + `<section class="group"><h2>${t('w.which')}</h2><div class="list"><div class="row stack">${typeSeg(e.type)}</div>${daysRow(e)}${openedRow(e)}`
    + `<label class="row"><span class="k">${t('f.brand')}</span><input type="text" autocomplete="off" data-field="brand" value="${esc(e.brand)}" placeholder="Acuvue Oasys" maxlength="120"></label></div></section>`
    + `<button class="btn primary" data-act="start">${t('w.start')}</button>`
    + (sb ? `<button class="link" data-act="auth">${t('w.have')}</button>` : '')
    + `<p class="foot"><a href="privacy.html">${t('privacy')}</a></p></section>`;
}

function vToday() {
  const td = today(), worn = !!S.log[td];
  let h = head(t('tab.today'), fmt(td, { weekday: 'long', day: 'numeric', month: 'long' }));
  const st = sides().map(stats);
  if (!S.dual) h += `<section class="card hero">${ring('left', st[0], true)}${say(st[0])}</section>`;
  else h += '<section class="card hero duo">' + ['left', 'right'].map((s, i) => `<div class="eye"><h2>${t('eye.' + s)}</h2>${ring(s, st[i], false)}${say(st[i], s)}</div>`).join('') + '</section>';

  const logBtn = worn
    ? `<button class="btn done" data-act="day" data-date="${td}" aria-pressed="true">${CHECK}${t('logged')}</button>`
    : `<button class="btn primary" data-act="day" data-date="${td}" aria-pressed="false">${t('log')}</button>`;
  const overSides = sides().filter((s, i) => st[i].over);
  if (overSides.length) {
    // At least one pair/lens is used up: starting a new one becomes the main action.
    overSides.forEach(s => { h += `<button class="btn primary" data-act="newpair" data-side="${s}">${S.dual ? t('newlens.' + s) : t('newpair')}</button>`; });
    h += worn ? `<button class="btn done" data-act="day" data-date="${td}" aria-pressed="true">${CHECK}${t('logged')}</button>` : `<button class="link" data-act="day" data-date="${td}">${t('log')}</button>`;
    if (S.dual) sides().forEach((s, i) => { if (!st[i].daily && !st[i].over) h += `<button class="link" data-act="newpair" data-side="${s}">${t('newlens.' + s)}</button>`; });
  } else {
    h += logBtn + (worn ? `<p class="hint">${t('undo')}</p>` : '');
    sides().forEach((s, i) => { if (!st[i].daily) h += `<button class="link" data-act="newpair" data-side="${s}">${S.dual ? t('newlens.' + s) : t('newpair')}</button>`; });
  }
  // Running low: say so once, quietly, with a way to reorder if a shop is set up.
  let shop = '';
  sides().forEach((s, i) => {
    const low = stockLow(s);
    if (low) h += `<p class="stockline">${stockText(s)}</p>`;
    if (low || (S.eyes[s].stock == null && (st[i].over || st[i].tone === 'warn'))) shop += shopBlock(s);
  });
  if (shop) h += shop + `<p class="hint">${t('shop.ad')}</p>`;
  return h;
}

function vCalendar() {
  const td = today(), now = new Date();
  if (!ui.month) ui.month = { y: now.getFullYear(), m: now.getMonth() };
  const y = ui.month.y, m = ui.month.m, first = new Date(y, m, 1);
  const isCurMonth = y === now.getFullYear() && m === now.getMonth();
  const offset = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  const lasts = {}, notes = [];
  sides().forEach(s => {
    const st = stats(s), who = S.dual ? t('eye.' + s) + ': ' : '';
    if (st.daily) return;
    if (st.over) notes.push(`<p class="note warn">${who}${t('cal.due')}.</p>`);
    else if (st.last) { lasts[st.last] = 1; notes.push(`<p class="note">${who}${t('cal.until', { d: fmt(st.last, { weekday: 'long', day: 'numeric', month: 'long' }) })}${S.count === 'worn' ? t('cal.ifdaily') : ''}.</p>`); }
  });
  let h = head(t('tab.calendar'));
  h += `<section class="card cal"><div class="cal-nav"><h2>${new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(first)}</h2><div>`
    + (isCurMonth ? '' : `<button class="cal-today" data-act="today-month">${t('cal.today')}</button>`)
    + `<button data-act="month" data-val="-1" aria-label="${t('cal.prev')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button>`
    + `<button data-act="month" data-val="1" aria-label="${t('cal.next')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></button>`
    + '</div></div><div class="grid">';
  for (let i = 0; i < 7; i++) h += `<span class="wd" aria-hidden="true">${new Intl.DateTimeFormat(locale(), { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i))}</span>`;
  for (let b = 0; b < offset; b++) h += '<span class="blank"></span>';
  let count = 0;
  for (let d = 1; d <= n; d++) {
    const ds = y + '-' + pad(m + 1) + '-' + pad(d), w = !!S.log[ds], fut = ds > td;
    if (w) count++;
    h += `<button data-act="day" data-date="${ds}"${fut ? ' disabled' : ''} class="${w ? 'is-worn ' : ''}${ds === td ? 'is-today ' : ''}${fut ? 'is-future ' : ''}${lasts[ds] ? 'is-last' : ''}" aria-label="${fmt(ds, { day: 'numeric', month: 'long' })}${w ? ', ' + t('cal.worn') : ''}${lasts[ds] ? ', ' + t('cal.last') : ''}"${fut ? '' : ` aria-pressed="${w}"`}><span class="dot">${d}</span></button>`;
  }
  h += `</div><div class="legend"><span><i class="a"></i>${t('cal.worn')}</span><span><i class="b"></i>${t('cal.last')}</span></div></section>`;
  if (notes.length) h += `<section class="group">${notes.join('')}</section>`;
  const avg = S.history.length ? Math.round(S.history.reduce((a, x) => a + x.worn, 0) / S.history.length) : null;
  h += '<section class="group"><div class="list">'
    + `<div class="row"><span class="k">${t('cal.month')}</span><span class="v">${nDays(count)}</span></div>`
    + `<div class="row"><span class="k">${t('cal.all')}</span><span class="v">${nDays(Object.keys(S.log).length)}</span></div>`
    + `<div class="row"><span class="k">${t('cal.streak')}</span><span class="v">${nDays(streak())}</span></div>`
    + (avg != null ? `<div class="row"><span class="k">${t('cal.history.avg')}</span><span class="v">${nDays(avg)}</span></div>` : '')
    + '</div></section>';
  if (S.history.length) {
    h += `<section class="group"><h2>${t('cal.history')}</h2><div class="list">`
      + S.history.slice(-5).reverse().map(x => {
        const who = x.side === 'left' || x.side === 'right' ? t('eye.' + x.side) + ' · ' : '';
        const span = fmt(x.start, { day: 'numeric', month: 'short' }) + ' – ' + fmt(x.end, { day: 'numeric', month: 'short' });
        return `<div class="row"><span class="k">${who}${span}</span><span class="v">${nDays(x.worn)}</span></div>`;
      }).join('') + '</div></section>';
  }
  const gLinks = googleLinks();
  h += `<section class="group"><div class="list"><button class="row action" data-act="ics"><span class="k">${t('cal.export')}</span></button>`
    + gLinks.map(g => `<a class="row action" href="${g.url}" target="_blank" rel="noopener noreferrer"><span class="k">${g.label}</span></a>`).join('')
    + '</div></section>';
  return h;
}

function vLenses() {
  const side = S.dual ? ui.side : 'left', e = S.eyes[side];
  const dSide = S.dual ? ui.side : (S.dualDetails ? ui.detailSide : 'left'), de = S.eyes[dSide];
  let h = head(t('tab.lenses'));
  if (S.dual) h += seg('side', [['left', t('eye.left')], ['right', t('eye.right')]], side, 'top');
  h += `<section class="group"><h2>${t('lens.schedule')}</h2><div class="list"><div class="row stack">${typeSeg(e.type)}</div>${daysRow(e)}${openedRow(e)}`
    + `<div class="row"><span class="k">${t(e.type === 'daily' ? 'f.stock.daily' : S.dual ? 'f.stock.lens' : 'f.stock')}</span><span class="stepper">`
    + `<button data-act="stock" data-val="-1" aria-label="${t('stock.less')}"${e.stock == null ? ' disabled' : ''}>${MINUS}</button><b class="round" aria-live="polite">${e.stock == null ? '\u2013' : e.stock}</b><button data-act="stock" data-val="1" aria-label="${t('stock.more')}">${PLUS}</button></span></div></div></section>`;
  h += `<section class="group"><h2>${t('lens.details')}</h2><div class="list">`;
  if (!S.dual) {
    h += `<div class="row"><span class="k">${t('lens.dualDetails')}</span>${sw('dualDetails', S.dualDetails, t('lens.dualDetails'))}</div>`;
    if (S.dualDetails) h += `<div class="row stack">${seg('detailSide', [['left', t('eye.left')], ['right', t('eye.right')]], ui.detailSide)}</div>`;
  }
  [['brand', 'Acuvue Oasys', 'text'], ['power', '−2.50', 'text'], ['bc', '8.5', 'decimal'], ['dia', '14.0', 'decimal'], ['notes', t('ph.notes'), 'text']].forEach(f => {
    h += `<label class="row"><span class="k">${t('f.' + f[0])}</span><input type="text" inputmode="${f[2]}" autocomplete="off" data-field="${f[0]}" value="${esc(de[f[0]])}" placeholder="${esc(f[1])}" maxlength="120"></label>`;
  });
  h += '</div></section>';
  const link = shopLink(dSide);
  if (link) h += `<section class="group"><div class="list"><a class="row action" href="${link}" target="_blank" rel="sponsored noopener noreferrer"><span class="k">${t('shop.order')}</span></a></div><p class="note">${t('shop.ad')}</p></section>`;
  return h;
}

function vSettings() {
  let h = head(t('tab.settings'));
  h += `<section class="group"><h2>${t('set.account')}</h2>`;
  if (!sb) h += `<p class="note">${t('set.nocloud')}</p>`;
  else if (!user) h += `<div class="list"><button class="row action" data-act="auth"><span class="k">${t('set.signin')}</span></button></div><p class="note">${t('set.signin.note')}</p>`;
  else h += `<div class="list"><div class="row"><span class="k">${t('a.email')}</span><span class="v">${esc(user.email || '')}</span></div>`
    + `<button class="row action" data-act="signout"><span class="k">${t('set.signout')}</span></button></div>`
    + (ui.syncErr ? `<p class="note warn">${t('set.syncerr')}</p>` : '');
  h += '</section>';

  h += `<section class="group"><div class="list"><div class="row"><span class="k">${t('set.dual')}</span>${sw('dual', S.dual, t('set.dual'))}</div></div></section>`;
  h += `<section class="group"><h2>${t('set.count')}</h2><div class="list"><div class="row stack">${seg('count', [['worn', t('count.worn')], ['calendar', t('count.calendar')]], S.count)}</div></div><p class="note">${t('set.count.note')}</p></section>`;

  h += `<section class="group"><h2>${t('set.reminder')}</h2><div class="list"><div class="row"><span class="k">${t('set.ask')}</span>${sw('notif', S.notif.on, t('set.reminder'))}</div>`;
  if (S.notif.on) h += `<label class="row"><span class="k">${t('set.time')}</span><input type="time" data-setting="time" value="${S.notif.time}"></label>`
    + `<button class="row action" data-act="test"><span class="k">${ui.sent ? t('set.sent') : t('set.test')}</span></button>`;
  h += `</div><p class="note${ui.msg ? ' warn' : ''}">${ui.msg ? t(ui.msg) : t(sb && user ? 'rem.cloud' : sb ? 'rem.local' : 'rem.cloud')}</p></section>`;

  const langOpts = [['auto', t('lang.auto') + ' (' + LANG_NAME[systemLang()] + ')']].concat(LANGS.map(l => [l, LANG_NAME[l]]));
  h += `<section class="group"><div class="list"><label class="row"><span class="k">${t('set.language')}</span><span class="pick"><select data-setting="lang">`
    + langOpts.map(o => `<option value="${o[0]}"${o[0] === S.lang ? ' selected' : ''}${o[0] === 'auto' ? '' : ` lang="${o[0]}"`}>${esc(o[1])}</option>`).join('')
    + `</select><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 10l4-4 4 4M8 14l4 4 4-4"/></svg></span></label></div></section>`;
  h += `<section class="group"><h2>${t('set.look')}</h2><div class="list"><div class="row stack">${seg('theme', [['auto', t('look.auto')], ['light', t('look.light')], ['dark', t('look.dark')]], S.theme)}</div></div></section>`;
  h += `<section class="group"><h2>${t('set.data')}</h2><div class="list">`
    + `<button class="row action" data-act="export"><span class="k">${t('set.export')}</span></button>`
    + `<button class="row action" data-act="import"><span class="k">${t('set.import')}</span></button></div>`
    + `<input type="file" id="imp-file" accept="application/json,.json" hidden>`
    + (ui.impMsg ? `<p class="note${ui.impErr ? ' warn' : ''}">${t(ui.impMsg)}</p>` : '') + '</section>';
  h += `<section class="group"><div class="list">${user ? `<button class="row danger" data-act="delete">${t('set.delete')}</button>` : `<button class="row danger" data-act="clear">${t('set.erase')}</button>`}</div></section>`;
  h += `<section class="group"><div class="list"><a class="row action" href="privacy.html"><span class="k">${t('set.privacy')}</span></a></div></section>`;
  const op = CFG.operator && typeof CFG.operator.name === 'string' ? CFG.operator.name.trim() : '';
  return h + `<p class="foot">LENSY 3.2${op ? ' \u00b7 ' + esc(op) : ''}<br>${t('foot.med')}<br>${t('foot')}</p>`;
}

const VIEWS = { today: vToday, calendar: vCalendar, lenses: vLenses, settings: vSettings };

function render() {
  document.documentElement.lang = lang();
  tabsEl.hidden = !S.onboarded;
  app.innerHTML = S.onboarded ? VIEWS[ui.tab]() : vWelcome();
  tabsEl.querySelectorAll('button').forEach(b => {
    b.querySelector('span').textContent = t('tab.' + b.dataset.tab);
    if (b.dataset.tab === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  app.querySelectorAll('.prog').forEach(el => {
    const id = el.dataset.ring, f = +el.dataset.frac, C = +el.dataset.c, prev = ringPrev[id];
    el.style.strokeDashoffset = C * (1 - (prev == null ? 0 : prev));
    ringPrev[id] = f;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.strokeDashoffset = C * (1 - f); }));
  });
}
// Re-render after background work, unless the user is typing in a field.
function softRender() {
  const a = document.activeElement;
  if (a && a.tagName === 'INPUT' && app.contains(a)) return;
  render();
}
function applyTheme() {
  const r = document.documentElement;
  if (S.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S.theme);
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => {
    m.content = S.theme === 'dark' ? '#000000' : S.theme === 'light' ? '#F2F2F7' : (i ? '#000000' : '#F2F2F7');
  });
}

/* ---------- sheets ---------- */
let lastFocus = null;
function openModal(o) {
  if (!ui.modal && document.activeElement instanceof HTMLElement) lastFocus = document.activeElement;
  ui.modal = o; renderModal();
}
function closeModal() {
  ui.modal = null; modalEl.innerHTML = '';
  if (lastFocus && lastFocus.isConnected) { try { lastFocus.focus(); } catch (e) {} }
  lastFocus = null;
}
function renderModal() {
  const o = ui.modal; if (!o) { modalEl.innerHTML = ''; return; }
  let box = '';
  if (o.kind === 'confirm') {
    box = `<h2 id="sh-t">${o.title}</h2><p>${o.text}</p>`
      + `<button class="btn first ${o.destructive ? 'destructive' : 'primary'}" data-act="modal-ok">${o.ok}</button>`
      + `<button class="btn plain" data-act="modal-close">${t('cancel')}</button>`;
  } else if (o.kind === 'auth') {
    const m = o.mode;
    box = `<h2 id="sh-t">${t(m === 'up' ? 'a.up' : m === 'reset' ? 'a.reset' : 'a.in')}</h2>`;
    if (m !== 'reset') {
      box += `<button class="btn first outline" data-act="oauth" data-val="google">${t('a.google')}</button>`;
      if (CFG.apple) box += `<button class="btn outline" data-act="oauth" data-val="apple">${t('a.apple')}</button>`;
      box += `<div class="or">${t('a.or')}</div>`;
    }
    box += '<form id="auth-form" novalidate>'
      + `<input class="field" id="a-email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" placeholder="${t('a.email')}" aria-label="${t('a.email')}" value="${esc(o.email || '')}">`
      + (m === 'reset' ? '' : `<input class="field" id="a-pass" type="password" autocomplete="${m === 'up' ? 'new-password' : 'current-password'}" maxlength="128" placeholder="${t(m === 'up' ? 'a.newpass' : 'a.pass')}" aria-label="${t('a.pass')}">`)
      + `<p class="msg" id="a-msg" role="status"></p>`
      + `<button class="btn primary" type="submit" id="a-go">${t(m === 'up' ? 'a.up' : m === 'reset' ? 'a.send' : 'a.in')}</button></form>`
      + '<div class="links">'
      + `<button class="link" data-act="auth-mode" data-val="${m === 'in' ? 'up' : 'in'}">${t(m === 'in' ? 'a.toUp' : 'a.toIn')}</button>`
      + (m === 'in' ? `<button class="link" data-act="auth-mode" data-val="reset">${t('a.forgot')}</button>` : `<a class="link" href="privacy.html" target="_blank" rel="noopener">${t('privacy')}</a>`) + '</div>';
  } else if (o.kind === 'consent') {
    box = `<h2 id="sh-t">${t('c.title')}</h2><p>${t('c.text')}</p><p><a href="privacy.html" target="_blank" rel="noopener">${t('privacy')}</a></p>`
      + `<button class="btn first primary" data-act="consent-yes">${t('c.ok')}</button><button class="btn plain" data-act="consent-no">${t('c.no')}</button>`;
  } else if (o.kind === 'newpass') {
    box = `<h2 id="sh-t">${t('a.setpass')}</h2><form id="pass-form" novalidate>`
      + `<input class="field" id="a-pass" type="password" autocomplete="new-password" maxlength="128" placeholder="${t('a.newpass')}" aria-label="${t('a.newpass')}">`
      + `<p class="msg" id="a-msg" role="status"></p><button class="btn primary" type="submit" id="a-go">${t('a.save')}</button></form>`;
  }
  modalEl.innerHTML = `<div class="scrim" data-act="modal-close"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="box">${box}</div></div></div>`;
  const f = modalEl.querySelector('input,[data-act="modal-ok"],[data-act="consent-yes"]'); if (f) f.focus();
}
const locked = () => !!ui.modal && (ui.modal.kind === 'newpass' || ui.modal.kind === 'consent'); // sheets that need an answer
function authMsg(key, bad) {
  const el = document.getElementById('a-msg'); if (!el) return;
  el.textContent = key ? t(key) : ''; el.classList.toggle('bad', !!bad);
}
function busy(on) { const b = document.getElementById('a-go'); if (b) b.disabled = on; }

/* ---------- account and sync ---------- */
let sb = null, user = null, syncing = false, opsTimer = 0, declined = false;
if (CFG.supabaseUrl && CFG.supabaseKey && self.supabase && self.supabase.createClient) {
  try {
    sb = self.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    // Never call back into the client from inside this callback; defer instead.
    sb.auth.onAuthStateChange((event, session) => setTimeout(() => onAuth(event, session), 0));
  } catch (e) { sb = null; }
}
function onAuth(event, session) {
  const next = session ? session.user : null;
  if (event === 'PASSWORD_RECOVERY') { user = next; openModal({ kind: 'newpass' }); return; }
  if (next && (!user || user.id !== next.id)) {
    user = next;
    if (ui.modal && ui.modal.kind === 'auth') closeModal();
    render(); sync();
  } else if (!next && user) { user = null; if (declined) { declined = false; render(); } else wipeLocal(); }
}
function wipeLocal() {
  const keep = { lang: S.lang, theme: S.theme };
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_asked'); } catch (e) {}
  S = defaults(); Object.assign(S, keep); ringPrev = {}; ui.month = null; ui.tab = 'today'; ui.msg = ''; ui.syncErr = false;
  persist(); applyTheme(); render(); window.scrollTo(0, 0);
}
function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } }

async function flushOps(uid) {
  if (!S.ops.length || !S.consent) return;
  const n = S.ops.length, m = {};
  S.ops.forEach(o => { m[o.d] = o.on; });
  const add = Object.keys(m).filter(d => m[d]), del = Object.keys(m).filter(d => !m[d]);
  if (add.length) { const { error } = await sb.from('wear_days').upsert(add.map(day => ({ user_id: uid, day })), { onConflict: 'user_id,day', ignoreDuplicates: true }); if (error) throw error; }
  if (del.length) { const { error } = await sb.from('wear_days').delete().eq('user_id', uid).in('day', del); if (error) throw error; }
  S.ops = S.ops.slice(n); persist();
}
async function pushSettings() {
  if (!sb || !user || !S.consent) return;
  const row = { user_id: user.id, data: settingsBlob(), reminder_on: S.notif.on, reminder_time: S.notif.time, tz: tz(), lang: lang(), consent_at: S.consent, consent_version: 1, updated_at: new Date(S.updated || Date.now()).toISOString() };
  const { error } = await sb.from('settings').upsert(row, { onConflict: 'user_id' });
  if (error) throw error;
}
async function sync() {
  if (!sb || !user || syncing) return;
  syncing = true; const uid = user.id;
  try {
    if (S.uid !== uid) {
      if (S.uid) { const keep = { lang: S.lang, theme: S.theme }; S = defaults(); Object.assign(S, keep); } // another account's data: start clean
      else Object.keys(S.log).forEach(d => S.ops.push({ d, on: true }));                                     // data from before signing in: bring it along
      S.uid = uid; S.fresh = true; S.consent = null; persist();
    }
    const { data: row, error } = await sb.from('settings').select('data,updated_at,consent_at').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    if (row && row.consent_at) S.consent = row.consent_at;
    if (!S.consent) { openModal({ kind: 'consent' }); return; } // nothing is stored in the account before the user agrees
    await flushOps(uid);
    const days = {};
    for (let from = 0; ; from += 1000) {
      const { data, error: e2 } = await sb.from('wear_days').select('day').eq('user_id', uid).order('day').range(from, from + 999);
      if (e2) throw e2;
      data.forEach(r => { if (isDate(r.day)) days[r.day] = true; });
      if (data.length < 1000) break;
    }
    S.ops.forEach(o => { if (o.on) days[o.d] = true; else delete days[o.d]; });
    S.log = days;
    const remote = row ? Date.parse(row.updated_at) || 0 : 0;
    const hasData = row && row.data && typeof row.data === 'object' && row.data.eyes;
    if (hasData && (S.fresh || remote > S.updated)) { applySettings(row.data); S.updated = remote; S.onboarded = row.data.onboarded !== false; applyTheme(); }
    else if (!row || !row.consent_at || S.updated > remote) { if (!S.updated) S.updated = Date.now(); await pushSettings(); }
    S.fresh = false; ui.syncErr = false; persist();
    if (S.notif.on && 'Notification' in window && Notification.permission === 'granted') enablePush().catch(() => {});
  } catch (e) { ui.syncErr = true; }
  finally { syncing = false; softRender(); }
}
function agreeConsent() { S.consent = new Date().toISOString(); persist(); closeModal(); sync(); }
async function declineConsent() { // sign out again; what was on the device before signing in stays there
  closeModal(); S.uid = null; S.ops = []; S.fresh = false; S.consent = null; persist();
  declined = true;
  try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  if (user) { user = null; declined = false; render(); }
}
function queueOp(d, on) {
  if (!sb || !user) return;
  S.ops.push({ d, on }); persist();
  clearTimeout(opsTimer);
  opsTimer = setTimeout(() => flushOps(user.id).then(() => setSyncErr(false), () => setSyncErr(true)), 400);
}

async function authSubmit() {
  const o = ui.modal, email = (document.getElementById('a-email').value || '').trim().toLowerCase();
  const passEl = document.getElementById('a-pass'), pass = passEl ? passEl.value : '';
  o.email = email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return authMsg('a.invalid', true);
  if (o.mode === 'up' && pass.length < 8) return authMsg('a.short', true);
  authMsg(''); busy(true);
  try {
    if (o.mode === 'in') {
      const { error } = await sb.auth.signInWithPassword({ email, password: pass });
      if (error) authMsg(error.status === 400 ? 'a.bad' : 'a.err', true);
    } else if (o.mode === 'up') {
      const { data, error } = await sb.auth.signUp({ email, password: pass, options: { emailRedirectTo: SITE } });
      if (error) authMsg(/password/i.test(error.message || '') ? 'a.short' : 'a.err', true);
      else if (!data.session) authMsg('a.confirm');
    } else {
      await sb.auth.resetPasswordForEmail(email, { redirectTo: SITE });
      authMsg('a.sent'); // same answer whether or not the address exists
    }
  } catch (e) { authMsg('a.err', true); }
  busy(false);
}
async function passSubmit() {
  const pass = document.getElementById('a-pass').value;
  if (pass.length < 8) return authMsg('a.short', true);
  busy(true);
  try {
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) authMsg('a.err', true); else { closeModal(); render(); sync(); }
  } catch (e) { authMsg('a.err', true); }
  busy(false);
}
async function signOut() {
  try { await flushOps(user.id); } catch (e) {}
  await dropPush();
  try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  if (user) { user = null; wipeLocal(); }
}
async function deleteAccount() {
  try {
    const { data, error } = await sb.functions.invoke('lensy', { body: { action: 'delete' } });
    if (error || !data || !data.ok) throw error || new Error('failed');
    await dropPush();
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
    user = null; wipeLocal();
  } catch (e) { ui.msg = ''; openModal({ kind: 'confirm', title: t('del.title'), text: t('del.fail'), ok: t('del.ok'), destructive: true, fn: deleteAccount }); }
}

/* ---------- calendar export ---------- */
function replaceDates() { return sides().map(s => { const st = stats(s); return st.last ? { side: s, date: addDays(st.last, 1) } : null; }).filter(Boolean); }
function googleLinks() {
  return replaceDates().map(r => {
    const title = t('ics.replace') + (S.dual ? ' (' + t('eye.' + r.side) + ')' : '');
    return {
      url: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + r.date.replace(/-/g, '') + '/' + addDays(r.date, 1).replace(/-/g, ''),
      label: S.dual ? t('cal.google.eye', { eye: t('eye.' + r.side) }) : t('cal.google')
    };
  });
}
function buildICS() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LENSY//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const ev = (uid, from, to, sum, alarm) => {
    L.push('BEGIN:VEVENT', 'UID:' + uid + '@lensy', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + from.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(to, 1).replace(/-/g, ''), 'SUMMARY:' + sum, 'TRANSP:TRANSPARENT');
    if (alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + sum, 'TRIGGER:PT9H', 'END:VALARM');
    L.push('END:VEVENT');
  };
  const days = Object.keys(S.log).sort();
  for (let i = 0; i < days.length; i++) { // back-to-back days become one event
    const a = days[i]; let b = a;
    while (i + 1 < days.length && days[i + 1] === addDays(b, 1)) b = days[++i];
    ev('worn-' + a, a, b, t('ics.worn'), false);
  }
  replaceDates().forEach(r => ev('replace-' + r.side + '-' + r.date, r.date, r.date, t('ics.replace') + (S.dual ? ' (' + t('eye.' + r.side) + ')' : ''), true));
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
function download(file) {
  const a = document.createElement('a'), u = URL.createObjectURL(file);
  a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function shareOrDownload(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: 'LENSY' }).catch(e => { if (e && e.name !== 'AbortError') download(file); });
  else download(file);
}
function exportData() {
  const out = { app: 'LENSY', exported: new Date().toISOString(), account: user ? user.email : null, consentGiven: S.consent, lenses: S.eyes, wearDays: Object.keys(S.log).sort(), history: S.history, settings: { dual: S.dual, dualDetails: S.dualDetails, count: S.count, reminder: S.notif, language: S.lang, appearance: S.theme } };
  download(new File([JSON.stringify(out, null, 2)], 'lensy-data.json', { type: 'application/json' }));
}
function parseBackup(raw) {
  if (!raw || typeof raw !== 'object' || raw.app !== 'LENSY' || !raw.lenses || typeof raw.lenses !== 'object' || !Array.isArray(raw.wearDays)) return null;
  const days = {};
  const td = today();
  raw.wearDays.forEach(d => { if (isDate(d) && d <= td) days[d] = true; });
  const set = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const blob = {
    eyes: raw.lenses,
    dual: set.dual,
    dualDetails: set.dualDetails,
    history: raw.history,
    count: set.count,
    notif: set.reminder,
    lang: set.language,
    theme: set.appearance
  };
  return { blob, days };
}
function applyBackup(parsed) {
  const prevDays = Object.keys(S.log);
  const nextDays = Object.keys(parsed.days);
  applySettings(parsed.blob);
  S.log = parsed.days;
  S.onboarded = true;
  if (sb && user) {
    prevDays.forEach(d => { if (!S.log[d]) S.ops.push({ d, on: false }); });
    nextDays.forEach(d => { if (!prevDays.includes(d)) S.ops.push({ d, on: true }); });
    clearTimeout(opsTimer);
    opsTimer = setTimeout(() => flushOps(user.id).then(() => setSyncErr(false), () => setSyncErr(true)), 400);
  }
  ui.impMsg = 'imp.done'; ui.impErr = false;
  applyTheme(); touch(); render();
}
function handleImportFile(file) {
  if (!file || file.size > 2 * 1024 * 1024) { ui.impMsg = 'imp.bad'; ui.impErr = true; render(); return; }
  const reader = new FileReader();
  reader.onload = () => {
    let parsed = null;
    try { parsed = parseBackup(JSON.parse(String(reader.result || ''))); } catch (e) {}
    if (!parsed) { ui.impMsg = 'imp.bad'; ui.impErr = true; render(); return; }
    const count = Object.keys(parsed.days).length;
    openModal({ kind: 'confirm', title: t('imp.title'), text: t('imp.text', { n: count }), ok: t('imp.ok'), fn: () => applyBackup(parsed) });
  };
  reader.onerror = () => { ui.impMsg = 'imp.bad'; ui.impErr = true; render(); };
  reader.readAsText(file);
}

/* ---------- reminders ---------- */
const canSW = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
if (canSW) navigator.serviceWorker.register('./sw.js').catch(() => {});
// The active service worker, or null if there is none within a few seconds (never hangs).
function getReg() {
  if (!canSW) return Promise.resolve(null);
  return Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 3000))]).catch(() => null);
}
const STATE_URL = new URL('./__lensy_state', location.href).href;
const PENDING_URL = new URL('./__lensy_pending', location.href).href;
const server = () => !!(sb && user && S.consent && CFG.vapidPublicKey);

function mirror() { // lets the service worker see what it needs for a reminder
  if (!canSW || !window.caches) return;
  const body = JSON.stringify({ notif: S.notif, log: S.log, server: server(), text: { body: t('notif.body'), yes: t('yes'), no: t('no') } });
  caches.open('lensy-state').then(c => c.put(STATE_URL, new Response(body, { headers: { 'Content-Type': 'application/json' } }))).catch(() => {});
}
async function absorbPending() { // "Yes" taps made on a notification while the app was closed
  if (!canSW || !window.caches) return;
  try {
    const c = await caches.open('lensy-state'), r = await c.match(PENDING_URL);
    if (!r) return;
    const list = await r.json(); await c.delete(PENDING_URL);
    let changed = false, counted = false;
    const td = today();
    (Array.isArray(list) ? list : []).forEach(d => {
      if (isDate(d) && d <= td && !S.log[d]) {
        S.log[d] = true; queueOp(d, true); changed = true;
        if (d === td) sides().forEach(s => { const e = S.eyes[s]; if (e.type === 'daily' && e.stock != null && e.stock > 0) { e.stock--; counted = true; } });
      }
    });
    if (counted) { touch(); softRender(); }
    else if (changed) { persist(); softRender(); }
  } catch (e) {}
}
function b64uBytes(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, ch => ch.charCodeAt(0));
}
async function enablePush() { // registers this device with the account for server-sent reminders
  if (!server()) return false;
  const reg = await getReg();
  if (!reg || !reg.pushManager) return false;
  const opts = { userVisibleOnly: true, applicationServerKey: b64uBytes(CFG.vapidPublicKey) };
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    try { sub = await reg.pushManager.subscribe(opts); }
    catch (e) { const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe(); sub = await reg.pushManager.subscribe(opts); }
  }
  const j = sub.toJSON();
  const { error } = await sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, user_id: user.id, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
  if (error) throw error;
  return true;
}
async function dropPush() {
  try {
    const reg = await getReg(), sub = reg && reg.pushManager && await reg.pushManager.getSubscription();
    if (!sub) return;
    if (sb && user) await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
  } catch (e) {}
}
async function notify() {
  try {
    const reg = await getReg();
    if (!reg || !('Notification' in window) || Notification.permission !== 'granted') return false;
    await reg.showNotification('LENSY', { body: t('notif.body'), tag: 'lensy-daily', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png', data: { date: today() }, actions: [{ action: 'yes', title: t('yes') }, { action: 'no', title: t('no') }] });
    return true;
  } catch (e) { return false; }
}
function reminderTick() { // fallback while not signed in: only works while the app is still in memory
  if (!S.notif.on || server() || document.visibilityState === 'visible') return;
  const td = today(), now = new Date(), tm = S.notif.time.split(':').map(Number);
  if (S.log[td] || now.getHours() * 60 + now.getMinutes() < tm[0] * 60 + tm[1]) return;
  try { if (localStorage.getItem(KEY + '_asked') === td) return; } catch (e) {}
  notify().then(ok => { if (ok) try { localStorage.setItem(KEY + '_asked', td); } catch (e) {} });
}
async function setReminder(on) {
  ui.msg = ''; ui.sent = false;
  if (!on) { S.notif.on = false; touch(); render(); return; }
  if (!('Notification' in window) || !canSW) { ui.msg = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'rem.ios' : 'rem.unsupported'; render(); return; }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
  if (p !== 'granted') { ui.msg = 'rem.blocked'; render(); return; }
  S.notif.on = true;
  if (server()) { try { await enablePush(); } catch (e) { ui.msg = 'rem.fail'; } }
  else { const reg = await getReg(); if (reg && reg.periodicSync) reg.periodicSync.register('lensy-reminder', { minInterval: 6 * 3600 * 1000 }).catch(() => {}); }
  touch(); render();
}

/* ---------- events ---------- */
function setDay(d) {
  const td = today();
  if (d > td) return;
  const on = !S.log[d];
  if (on) S.log[d] = true; else delete S.log[d];
  if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  let counted = false; // daily lenses: toggling today adjusts spare stock (backfilling past days does not)
  if (d === td) sides().forEach(s => { const e = S.eyes[s]; if (e.type === 'daily' && e.stock != null) { e.stock = Math.max(0, Math.min(999, e.stock + (on ? -1 : 1))); counted = true; } });
  if (counted) touch(); else persist();
  queueOp(d, on); render();
}
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, val = el.dataset.val;
  switch (act) {
    case 'modal-close': if (ev.target === el && !locked()) closeModal(); return;
    case 'consent-yes': agreeConsent(); return;
    case 'consent-no': declineConsent(); return;
    case 'stock': {
      const e = S.eyes[S.dual ? ui.side : 'left'], step = +val > 0 ? 1 : -1;
      e.stock = e.stock == null ? (step > 0 ? 1 : null) : (e.stock + step < 0 ? null : Math.min(999, e.stock + step));
      touch(); render(); return;
    }
    case 'modal-ok': { const fn = ui.modal && ui.modal.fn; closeModal(); if (fn) fn(); return; }
    case 'tab': if (ui.tab !== el.dataset.tab) { ui.tab = el.dataset.tab; ui.msg = ''; ui.sent = false; ui.impMsg = ''; render(); window.scrollTo(0, 0); } return;
    case 'day': setDay(el.dataset.date); return;
    case 'start': S.onboarded = true; touch(); render(); window.scrollTo(0, 0); return;
    case 'newpair': {
      const side = el.dataset.side;
      openModal({ kind: 'confirm', title: S.dual ? t('newlens.' + side) + '?' : t('new.title'), text: t('new.text'), ok: S.dual ? t('newlens.' + side) : t('new.ok'), fn: () => {
        const prev = S.eyes[side], st = stats(side);
        if (prev.type !== 'daily' && st.used > 0) {
          S.history.push({ side: S.dual ? side : 'both', start: prev.start, end: today(), worn: st.used, max: st.max });
          if (S.history.length > 20) S.history = S.history.slice(-20);
        }
        S.eyes[side].start = today(); if (!S.dual) S.eyes.right.start = today();
        if (S.eyes[side].stock > 0) S.eyes[side].stock--; // one spare is now in use
        touch(); render();
      } });
      return;
    }
    case 'month': { let m = ui.month.m + +val, y = ui.month.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } ui.month = { y, m }; render(); return; }
    case 'today-month': { const now = new Date(); ui.month = { y: now.getFullYear(), m: now.getMonth() }; render(); return; }
    case 'side': ui.side = val; render(); return;
    case 'detailSide': ui.detailSide = val; render(); return;
    case 'dualDetails': {
      S.dualDetails = !S.dualDetails;
      if (S.dualDetails && eyeDetailsEmpty(S.eyes.right) && !eyeDetailsEmpty(S.eyes.left)) copyEyeDetails(S.eyes.left, S.eyes.right);
      ui.detailSide = 'left';
      touch(); render(); return;
    }
    case 'type': {
      const s = S.dual ? ui.side : 'left';
      if (TYPES[val] && S.eyes[s].type !== val) { S.eyes[s].type = val; S.eyes[s].start = today(); if (!S.dual) { S.eyes.right.type = val; S.eyes.right.start = today(); } }
      if (S.onboarded) touch(); else persist();
      render(); return;
    }
    case 'dual': {
      S.dual = !S.dual; ui.side = 'left';
      if (S.dual) {
        if (eyeDetailsEmpty(S.eyes.right) && !eyeDetailsEmpty(S.eyes.left)) copyEyeDetails(S.eyes.left, S.eyes.right);
        if (S.eyes.right.stock == null && S.eyes.left.stock != null) S.eyes.right.stock = S.eyes.left.stock;
      }
      touch(); render(); return;
    }
    case 'count': S.count = val === 'calendar' ? 'calendar' : 'worn'; touch(); render(); return;
    case 'theme': S.theme = val; applySettings(settingsBlob()); applyTheme(); touch(); render(); return;
    case 'notif': setReminder(!S.notif.on); return;
    case 'test': notify().then(ok => { ui.sent = ok; ui.msg = ok ? '' : 'rem.testfail'; render(); }); return;
    case 'ics': shareOrDownload(new File([buildICS()], 'lensy.ics', { type: 'text/calendar' })); return;
    case 'export': exportData(); return;
    case 'import': { const inp = document.getElementById('imp-file'); if (inp) { inp.value = ''; inp.click(); } return; }
    case 'auth': if (sb) openModal({ kind: 'auth', mode: 'in' }); return;
    case 'auth-mode': { const e = document.getElementById('a-email'); openModal({ kind: 'auth', mode: val, email: e ? e.value : '' }); return; }
    case 'oauth': if (sb && (val === 'google' || val === 'apple')) sb.auth.signInWithOAuth({ provider: val, options: { redirectTo: SITE } }).catch(() => authMsg('a.err', true)); return;
    case 'signout': openModal({ kind: 'confirm', title: t('out.title'), text: t('out.text'), ok: t('set.signout'), fn: signOut }); return;
    case 'delete': openModal({ kind: 'confirm', title: t('del.title'), text: t('del.text'), ok: t('del.ok'), destructive: true, fn: deleteAccount }); return;
    case 'clear': openModal({ kind: 'confirm', title: t('erase.title'), text: t('erase.text'), ok: t('erase.ok'), destructive: true, fn: wipeLocal }); return;
  }
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'auth-form' && sb) authSubmit();
  if (ev.target.id === 'pass-form' && sb) passSubmit();
});
document.addEventListener('input', ev => {
  const el = ev.target, f = el.dataset.field;
  if (!f || f === 'start') return;
  if (f === 'days') {
    const n = parseInt(el.value, 10);
    if (Number.isInteger(n) && n >= 2 && n <= 365) {
      const s = S.dual ? ui.side : 'left';
      S.eyes[s].days = n; if (!S.dual) S.eyes.right.days = n;
      if (S.onboarded) touch(); else persist();
    }
    return;
  }
  const s = S.dual ? ui.side : (S.dualDetails ? ui.detailSide : 'left');
  const v = el.value.slice(0, 120);
  S.eyes[s][f] = v;
  if (!S.dual && !S.dualDetails) S.eyes.right[f] = v;
  if (S.onboarded) touch(); else persist();
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.id === 'imp-file' && el.files && el.files[0]) { handleImportFile(el.files[0]); return; }
  if (el.dataset.field === 'days') {
    const n = Math.max(2, Math.min(365, parseInt(el.value, 10) || 30));
    const s = S.dual ? ui.side : 'left';
    S.eyes[s].days = n; if (!S.dual) S.eyes.right.days = n;
    if (S.onboarded) touch(); else persist();
    render(); return;
  }
  if (el.dataset.field === 'start') {
    if (isDate(el.value) && el.value <= today()) {
      S.eyes[S.dual ? ui.side : 'left'].start = el.value; if (!S.dual) S.eyes.right.start = el.value;
      if (S.onboarded) touch(); else persist();
    }
    render();
  }
  if (el.dataset.setting === 'lang') { S.lang = LANGS.includes(el.value) ? el.value : 'auto'; touch(); render(); return; }
  if (el.dataset.setting === 'time' && /^([01]\d|2[0-3]):[0-5]\d$/.test(el.value)) {
    S.notif.time = el.value; try { localStorage.removeItem(KEY + '_asked'); } catch (e) {}
    touch();
  }
});
document.addEventListener('keydown', ev => {
  if (!ui.modal) return;
  if (ev.key === 'Escape' && !locked()) { closeModal(); return; }
  if (ev.key === 'Tab') {
    const focusable = Array.from(modalEl.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }
});

let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    absorbPending(); sync();
    if (shownDay !== today()) { shownDay = today(); softRender(); }
  } else reminderTick();
});
window.addEventListener('online', () => sync());
// On Automatic, follow the device when its language changes. pushSettings stores the language the reminder is sent in.
window.addEventListener('languagechange', () => { if (S.lang === 'auto') { persist(); softRender(); if (sb && user) touch(); } });
setInterval(() => {
  reminderTick();
  if (shownDay !== today() && document.visibilityState === 'visible') { shownDay = today(); softRender(); }
}, 60000);
if (canSW) navigator.serviceWorker.addEventListener('message', e => {
  if (e.data && e.data.type === 'lensy-pending') { absorbPending(); sync(); }
});

/* ---------- start ---------- */
try {
  applyTheme(); render(); mirror(); absorbPending();
  if (sb && /error_description=/.test(location.hash + location.search)) { // a sign-in link came back with an error
    history.replaceState(null, '', SITE);
    openModal({ kind: 'auth', mode: 'in' }); authMsg('a.err', true);
  }
} catch (err) {
  app.textContent = 'LENSY could not start: ' + (err && err.message);
}
})();
