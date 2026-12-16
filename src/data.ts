import type { Content } from './types';
import { groupCafe } from './narrative/groupCafe';
import { initialStory, initialTriggers } from './narrative/intro';
import { laterWeek, laterTriggers } from './narrative/week';
import { sideEvents } from './narrative/side';
import { sideMemories } from './narrative/memories';
import { initialDaily } from './narrative/daily';
// Temporary content for exercising the engine, not final narrative.
export const content: Content = {
 species: ['frog'], hobbies: ['Musica','Lettura','Videogiochi','Natura','Cucina','Arte','Sport','Cinema'].map((name, i) => ({ id: ['music','reading','games','nature','cooking','art','sport','cinema'][i]!, name })),
 locations: [{id:'home',name:'Casa'},{id:'park',name:'Parco'},{id:'cafe',name:'Caffè'},{id:'square',name:'Piazza'}],
 npcs: [
  {id:'pip',name:'Pip',species:'Volpe',description:'Una volpe piena di idee.',personality:'Espansivo ed entusiasta, a volte distratto dai propri programmi.',interests:['sport','nature','games'],asset:'assets/characters/pip.png',initialRelationship:{familiarity:40,trust:35}},
  {id:'nocciola',name:'Nocciola',species:'Riccio',description:'Un riccio tranquillo.',personality:'Riservato e attento, apprezza la compagnia senza fretta.',interests:['reading','nature','cooking','games'],asset:'assets/characters/nocciola.png',initialRelationship:{familiarity:30,trust:40}},
  {id:'luna',name:'Luna',species:'Coniglio',description:'Una coniglia premurosa.',personality:'Sensibile e attenta alle interpretazioni degli altri.',interests:['art','music','cinema'],asset:'assets/characters/luna.png',initialRelationship:{familiarity:40,trust:40}},
  {id:'pepe',name:'Pepe',species:'Gatto',description:'Un gatto indipendente.',personality:'Diretto e ironico, non sempre delicato.',interests:['games','cinema','cooking'],asset:'assets/characters/pepe.png',initialRelationship:{familiarity:35,trust:30}}],
 memories: [{id:'pip_message',title:'Un messaggio da Pip',description:'Un messaggio arrivato il giorno dopo.'},{id:'questioni_fondamentali',title:'Questioni di fondamentale importanza',description:'Una discussione al tavolo del caffè.'},{id:'pomeriggio_parco',title:'Un pomeriggio al parco',description:'Una partita con Pip e una pausa al parco.'},{id:'pallone_scomparso',title:'Il pallone scomparso',description:'La foto del pallone finito nel cespuglio.'},{id:'fontana_cioccolato',title:'La fontana di cioccolato',description:'Un’idea di Pip e una risata.'},{id:'piccolo_universo',title:'Un piccolo universo',description:'Nocciola racconta il suo gioco spaziale.'},{id:'mille_regole',title:'Il gioco dalle mille regole',description:'Un gioco e tante regole inventate insieme.'},{id:'panchina_due',title:'Una panchina per due',description:'Un momento al parco con Nocciola.'},{id:'serata_piazza',title:'Una serata in piazza',description:'Il gioco inventato da Pip alla festa.'},{id:'piccolo_saluto',title:'Un piccolo saluto',description:'Una breve visita alla festa.'},{id:'serata_compagnia',title:'Una serata in compagnia',description:'Una serata tranquilla con un amico.'},{id:'serata_tranquilla',title:'Una serata tranquilla',description:'Una foto della festa arrivata a casa.'},...sideMemories],
 automatic:[...initialTriggers,...laterTriggers],

 activities: [
  {id:'rest',name:'Riposare',category:'rest',locations:['home'],effects:[{type:'stat',stat:'socialEnergy',amount:22},{type:'emotion',emotion:'relaxed'}]},
  {id:'read',name:'Leggere',category:'personal',locations:['home','park'],hobby:'reading',effects:[{type:'stat',stat:'socialEnergy',amount:12},{type:'stat',stat:'serenity',amount:8}]},
  {id:'quiet_time',name:'Prendersi un momento',category:'personal',locations:['home'],effects:[{type:'stat',stat:'socialEnergy',amount:15},{type:'stat',stat:'serenity',amount:4}]},
  ...(['music','games','nature','cooking','art','sport','cinema'] as const).map((hobby,i) => ({id:`hobby_${hobby}`,name:['Ascoltare musica','Giocare a un videogioco','Curare una pianta','Preparare qualcosa','Disegnare','Fare un po’ di movimento','Guardare un film'][i]!,category:'personal' as const,locations:['home'],hobby,effects:[{type:'stat' as const,stat:'socialEnergy' as const,amount:12},{type:'stat' as const,stat:'serenity' as const,amount:6}]})),
  {id:'message',name:'Scrivere un messaggio',category:'communication',locations:['home'],effects:[{type:'stat',stat:'socialEnergy',amount:-6}]},
  {id:'walk',name:'Fare una passeggiata',category:'outside',locations:['park','cafe','square'],effects:[{type:'stat',stat:'socialEnergy',amount:6},{type:'stat',stat:'serenity',amount:3}]}],
 desires: [
  {id:'reading',text:'Vorrei leggere qualcosa.',condition:{hobby:'reading'},relatedActivities:['read']},
  {id:'games',text:'Mi piacerebbe giocare a un videogioco.',condition:{hobby:'games'},relatedActivities:['hobby_games']},
  {id:'rest',text:'Oggi preferirei restare a casa.',boosts:[{condition:{stat:'socialEnergy',op:'lt',value:35},multiplier:3}],relatedActivities:['rest']},
  {id:'walk',text:'Mi piacerebbe fare una passeggiata.',boosts:[{condition:{stat:'socialEnergy',op:'gte',value:60},multiplier:2}],relatedActivities:['walk']},
  {id:'personal',text:'Vorrei dedicarmi un po’ di tempo.',boosts:[{condition:{stat:'serenity',op:'lt',value:40},multiplier:2}],relatedActivities:['quiet_time']},
  {id:'plant',text:'Mi chiedo come stia la piantina al parco.',condition:{event:'side_nocciola_plant'},relatedActivities:['walk']}
 ],
 events: [
  {id:'pip_invite',legacy:true,title:'Invito di Pip',category:'contextual',activities:['message'],npcs:['pip'],weight:1,thought:'Chissà cosa propone Pip.',start:'start',nodes:{start:{text:'Pip ti invita a fare qualcosa insieme.',choices:[{id:'pip_yes',text:'Volentieri, con calma.',effects:[{type:'relationship',npc:'pip',field:'familiarity',amount:3},{type:'schedule',event:'pip_followup',dayOffset:1}]},{id:'pip_no',text:'Oggi preferisco riposare.',effects:[{type:'schedule',event:'pip_followup',dayOffset:1},{type:'flag',flag:'pip_boundary',value:true}]}]}}},
  {id:'pip_followup',legacy:true,title:'Un messaggio da Pip',category:'priority',scheduledOnly:true,activities:['message'],npcs:['pip'],start:'start',nodes:{start:{text:'Il giorno dopo, Pip ti scrive: «Ci sentiamo quando ti va».',effects:[{type:'memory',memory:'pip_message'}]}}},
  {id:'ambiguous',legacy:true,title:'Un saluto incerto',category:'contextual',activities:['walk'],npcs:['luna'],start:'start',nodes:{start:{text:'Luna passa senza salutare. Forse non ti ha visto?',next:'reply'},reply:{text:'Come vuoi reagire?',choices:[{id:'ask_luna',text:'Chiederle come sta.',effects:[{type:'relationship',npc:'luna',field:'trust',amount:2}]},{id:'wait_luna',text:'Lasciar passare il momento.'}]}}},
  {id:'low_energy',legacy:true,title:'Un momento tranquillo',category:'priority',activities:['rest'],condition:{stat:'socialEnergy',op:'lt',value:35},start:'start',nodes:{start:{text:'Un po’ di tranquillità sembra proprio adatta a questo momento.',effects:[{type:'emotion',emotion:'relaxed'}]}}},
  {id:'breeze',legacy:true,title:'Una brezza',category:'random',activities:['walk'],repeatable:true,cooldown:2,start:'start',nodes:{start:{text:'Una brezza attraversa il villaggio.'}}},
  groupCafe,
  ...initialStory,
  ...laterWeek,
  ...sideEvents,
  ...initialDaily
 ]
};
