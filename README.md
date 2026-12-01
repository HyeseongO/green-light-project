# GreenLight

GreenLight is a startup concept for 6 to 8 week hiring programs. About 10 students train on a real company project, and the partner company signs a contract to hire 1 to 2 of them as interns. The first pilots are planned for DePauw University and Indiana.

This repository is the product website, built as the final project for BUSA 310 ("From Prediction to Product") at DePauw University.

**Live site:** https://hyeseongo.github.io/green-light-project/

![GreenLight: Stop applying in the dark. Get the green light.](img/og.png)

## Status

This is a prototype. Please read it with these limits in mind.

- **The forms are demos.** Apply, Partner, Log in and Talk to us check what you type, but nothing is sent or saved. There is no server and no database.
- **Prices are not final.** The $400 per-student fee paid by universities and the $1,000 company payment are being tested and may change.
- **No cohort has run yet.** The cohort shown in the hero is a sample.

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | The problem, how the program works, who it is for, the predictor, a comparison with other programs, pricing and FAQ |
| Apply | `apply.html` | Student application form (demo) |
| Partner | `partner.html` | Company sign-up form (demo) |
| Log in | `login.html` | Log in and sign up (demo) |
| Talk to us | `contact.html` | Contact form (demo) |
| Team | `team.html` | The student team behind the project |

## The predictor

The "Hiring odds preview" on the home page lets a visitor pick a major and a region.

**The large percentage is a real rate, not a model prediction.** It is the share of recent graduates in that major and region who work full-time in a college-level job, read from `data/greenlight_us_lookup.csv`.

**The model is only used to rank majors.** `data/greenlight_us_model.json` holds a logistic regression, and `js/predictor.js` runs it in the browser to show where a major ranks out of 13.

### Data

- **Source:** U.S. Census Bureau, American Community Survey 2024 1-year PUMS
- **Who is included:** bachelor's graduates aged 22 to 27 who are not in school (48,295 people in the sample)
- **Outcome:** working full-time (35 or more hours a week) in a management, business, science or arts occupation
- **Inputs:** major (12 groups plus "Other"), Census region (4) and age

### How accurate the model is

| Measure | Logistic regression | Age-only baseline |
|---|---|---|
| AUC on test data | 0.629 | 0.552 |
| Balanced accuracy | 59.8% | 54.1% |

An AUC of 0.5 is a coin flip and 1.0 is perfect, so this model is weak. Major, region and age alone do not say much about one person, which is why the site shows real group rates and uses the model only for ranking.

### Limits of the data

- The survey records where people live now, not where they went to college.
- Rates pool ages 22 to 27. The rate at 22 is lower than the pooled rate.
- The model has no GPA, internship or skills data.

## Run it locally

The site is plain HTML, CSS and JavaScript with no build step. The predictor loads its data files with `fetch`, so open the site through a local server instead of opening the file directly.

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Project structure

```
index.html, apply.html, partner.html,
login.html, contact.html, team.html     pages
css/
  base.css          design tokens, navigation, hero, shared sections
  components.css    forms, panels, buttons, status lists
  landing.css       home page sections
  pages.css         sub-pages and the team grid
js/
  nav.js            mobile menu
  landing.js        scroll progress in "How it works"
  predictor.js      predictor lookup and model ranking
  forms.js          form checks and demo submit
data/               predictor lookup table and model file
img/                icons, link preview image and team photos
```

Colours, type sizes, spacing and corner sizes are defined once as CSS variables at the top of `css/base.css`.

## Branches

- `main` holds confirmed work and is what GitHub Pages publishes.
- `draft` is where changes are made first.

## Sources

- **Problem statistics:** Kelly Services (with Handshake data) and the Drexel 2026 College Hiring Outlook, as credited under each figure on the home page.
- **Program comparison:** each program's public pages, collected in the team's market research. Details may have changed.
- **Predictor:** U.S. Census Bureau, ACS 2024 1-year PUMS.

## Team

Built by four DePauw University students.

| Name | Class | Field of study |
|---|---|---|
| Hyeseong Oh | 2027 | Computer Science & Business Analytics |
| Seunggyu Kim | 2029 | Business Analytics |
| Owen Nguyen | 2027 | Economics & Business Analytics, double major |
| Amy Luong | 2028 | Business Analytics major, Communication minor |

See the [Team page](https://hyeseongo.github.io/green-light-project/team.html) for profiles.
