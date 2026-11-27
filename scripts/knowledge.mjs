// Génère chatbot/knowledge.md à partir des textes du site (src/content/fr.js),
// pour que l'assistant et le site disent exactement la même chose.
// Usage : node scripts/knowledge.mjs
import { writeFileSync } from 'node:fs';
import fr from '../src/content/fr.js';

const list = items => items.map(x => `- ${x}`).join('\n');
const pairs = items => items.map(([a, b]) => `- **${a}** : ${b}`).join('\n');

const md = `# Atlas NéoDig — base de connaissances

## Identité
${fr.company.story.join('\n\n')}

Slogan : « Votre partenaire digital. »
Bureaux : ${fr.company.offices.map(o => o[0]).join(', ')} (Maroc).
Contact : atlasneodig@gmail.com — site : atlasneodig.com — formulaire : https://atlasneodig.com/contact
${fr.home.facts.map(([a, b]) => `- ${a} : ${b}`).join('\n')}

## Organisation
${fr.home.aboutText}
Équipes : ${fr.home.teams.join(', ')}.

## Les six pôles
${fr.services.map(s => `### ${s.name} (page : https://atlasneodig.com/services/${s.slug})
${s.lead}
${pairs(s.offer)}
${s.casesTitle} :
${list(s.cases)}${s.local ? `
${s.localTitle} :
${list(s.local)}` : ''}${s.stack ? `\n${s.stackTitle} : ${s.stack.join(', ')}` : ''}`).join('\n\n')}

${fr.servicesPage.transverseTitle} : ${fr.servicesPage.transverse.join(', ')}.

## Méthode (5 étapes)
${fr.approach.steps.map((s, i) => `${i + 1}. **${s.name}** — ${s.text} Livrables : ${s.get.join(', ')}.`).join('\n')}

## Pourquoi Atlas NéoDig
${pairs(fr.approach.principles)}

## Valeurs
${pairs(fr.company.values)}

## Engagements
${pairs(fr.company.engagements)}

## Réalisations (clients confidentiels)
${fr.work.cases.map(c => `- **${c.name}** (${c.sector}) : ${c.summary}`).join('\n')}

## Devis
${fr.contact.lead}
Étapes après une demande : ${fr.contact.next.join(' ')}
`;

writeFileSync('chatbot/knowledge.md', md);
console.log(`chatbot/knowledge.md : ${md.length} caractères`);
