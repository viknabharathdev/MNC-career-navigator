import { MapPinned, Globe2, Navigation, Layers3, LibraryBig, FileText } from 'lucide-react';
export const explorers = [
  {to:'/explore/nearby',title:'Nearby companies',icon:Navigation,art:'nearby',scope:'25–500 km',description:'Discover company offices within reach of your location.'},
  {to:'/explore/india',title:'Explore India',icon:MapPinned,art:'india',scope:'Pan-India',description:'Find companies across states, cities and technology hubs.'},
  {to:'/explore/global',title:'Explore worldwide',icon:Globe2,art:'global',scope:'International',description:'Explore global headquarters and offices around the world.'}
];
export const toolkit = [
  {to:'/roles',title:'Career roles',icon:Layers3,description:'See what different roles involve, from skills to career progression.'},
  {to:'/resources',title:'Learning resources',icon:LibraryBig,description:'Find courses and documentation for the skills you want to build.'},
  {to:'/resume',title:'Résumé guidance',icon:FileText,description:'Turn your projects and experience into a clear first résumé.'}
];
