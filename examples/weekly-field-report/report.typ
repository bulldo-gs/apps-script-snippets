// Standard Typst only. Keep this file and shifts.csv in the same directory.
#let lang = sys.inputs.at("lang", default: "en")
#assert(("en", "fr").contains(lang), message: "Set lang to en or fr.")
#let tr(en, fr) = if lang == "fr" { fr } else { en }
#let ink = rgb("#162d35")
#let accent = rgb("#126758")
#let rule = rgb("#d5dfdc")
#set document(title: tr("Weekly field report", "Rapport de chantier hebdomadaire"), author: "bulldo.gs")
#set page(paper: "us-letter", margin: (x: 0.76in, y: 0.68in))
#set text(font: "Libertinus Serif", size: 11pt, lang: lang, fill: ink)
#set par(justify: false)
#let csv-rows = csv("shifts.csv")
#assert(csv-rows.first() == ("date", "start", "end", "site", "notes", "receipt_label"), message: "Expected CSV headers: date,start,end,site,notes,receipt_label")
#let rows = csv-rows.slice(1)
#assert(rows.len() == 7, message: "Supply exactly seven consecutive rows, Monday through Sunday.")
#let parse-date(s) = {
  assert(s.match(regex("^\d{4}-\d{2}-\d{2}$")) != none, message: "Dates must use YYYY-MM-DD.")
  let d = s.split("-").map(int)
  datetime(year: d.at(0), month: d.at(1), day: d.at(2))
}
#let minutes(s) = {
  if s.match(regex("^([01][0-9]|2[0-3]):[0-5][0-9]$")) == none { return none }
  let hm = s.split(":").map(int)
  hm.first() * 60 + hm.last()
}
#let hours(m) = str(calc.quo(m, 60)) + " h " + (if calc.rem(m, 60) < 10 { "0" } else { "" }) + str(calc.rem(m, 60)) + " min"
#let first = parse-date(rows.first().first())
#assert(first.weekday() == 1, message: "The first row must be Monday.")
#let shifts = ()
#let reviews = ()
#let total = 0
#for (i, row) in rows.enumerate() {
  assert(row.len() == 6, message: "Each CSV row must have all six columns.")
  let (date, start, end, site, notes, receipt) = row.map(s => s.trim())
  assert(parse-date(date) == first + duration(days: i), message: "Dates must be consecutive Monday through Sunday.")
  if (start, end, site, notes, receipt).all(s => s == "") { continue }
  let begin = minutes(start)
  let finish = minutes(end)
  let issue = if start == "" and end == "" { tr("Missing start and end", "Début et fin manquants") }
    else if start == "" { tr("Missing start", "Heure de début manquante") }
    else if end == "" { tr("Missing end", "Heure de fin manquante") }
    else if begin == none or finish == none { tr("Check 24-hour times", "Vérifier les heures (format 24 h)") }
    else if finish <= begin { tr("Check same-day interval", "Vérifier la période dans la même journée") }
  if issue != none {
    reviews.push((date: date, site: site, start: start, end: end, issue: issue, notes: notes, receipt: receipt))
    continue
  }
  let worked = finish - begin
  total += worked
  shifts.push((date: date, start: start, end: end, site: site, notes: notes, receipt: receipt, worked: worked))
}
#let details(row) = {
  if row.notes != "" { [#row.notes] }
  if row.receipt != "" { if row.notes != "" { linebreak() }; [#tr("Receipt label", "Réf. du reçu") · #row.receipt] }
}
#let section(s) = block(above: 17pt, below: 6pt, text(size: 15pt, weight: "bold", fill: accent, s))
#text(size: 27pt, weight: "bold", tr("Weekly field report", "Rapport de chantier hebdomadaire"))
#v(1pt)
#text(size: 12pt)[#rows.first().first() #tr("to", "au") #rows.last().first()]
#v(12pt)
#block(fill: rgb("#e5f0eb"), inset: 12pt, width: 100%, radius: 4pt)[
  #text(size: 12pt, weight: "bold", tr("Completed shifts", "Quarts complets")) #h(0.8em) #shifts.len()
  #h(1fr) #text(size: 12pt, weight: "bold", tr("Weekly total", "Total de la semaine")) #h(0.8em) #text(size: 15pt, weight: "bold", hours(total))
]
#section(tr("Completed workdays", "Journées de travail complètes"))
#if shifts.len() == 0 { tr("No complete shifts this week.", "Aucun quart complet cette semaine.") }
#for row in shifts {
  block(above: 5pt, below: 5pt)[
    #text(weight: "bold")[#row.date #if row.site != "" [· #row.site]]
    #h(1fr) #row.start–#row.end #h(1em) #text(weight: "bold", hours(row.worked))
    #if row.notes != "" or row.receipt != "" [#linebreak()#details(row)]
  ]
  line(length: 100%, stroke: 0.5pt + rule)
}
#if reviews.len() > 0 {
  section(tr("Review before approval", "À vérifier avant approbation"))
  for row in reviews {
    block(above: 5pt, below: 5pt)[
      #text(weight: "bold")[#row.date #if row.site != "" [· #row.site]]
      #linebreak()#row.issue #if row.start != "" [· #tr("start", "début") #row.start] #if row.end != "" [· #tr("end", "fin") #row.end]
      #if row.notes != "" or row.receipt != "" [#linebreak()#details(row)]
    ]
  }
  text(size: 10pt, tr("Review entries are excluded from the weekly total.", "Les entrées à vérifier sont exclues du total de la semaine."))
}
