import { Dna, UsersRound, Trees, ShieldCheck, Files, Binoculars, PanelsTopLeft, House } from 'lucide-react'

export const species = [
  {
    slug: 'elephant', name: 'Asian Elephant', latin: 'Elephas maximus',
    status: 'Endangered', range: 'South and Southeast Asia', habitat: 'Forests and grasslands',
    story: 'As elephants move through thick forest, they open paths that other animals use. Keeping those routes connected helps wildlife reach food and water.',
    source: 'WWF', url: 'https://www.worldwildlife.org/species/elephant/asian-elephant/',
    alt: 'An elephant walking along a forest trail in shafts of morning light'
  },
  {
    slug: 'tiger', name: 'Tiger', latin: 'Panthera tigris',
    status: 'Endangered', range: 'Asia', habitat: 'Forests, grasslands and mangroves',
    story: 'A tiger can range across a large territory. Roads and cleared land divide that territory into smaller patches, making it harder for tigers to move between populations.',
    source: 'WWF', url: 'https://www.worldwildlife.org/species/tiger/',
    alt: 'A tiger approaching through dense green foliage in warm sunlight'
  },
  {
    slug: 'wolf', name: 'Red Wolf', latin: 'Canis rufus',
    status: 'Critically endangered', range: 'Eastern North Carolina, USA', habitat: 'Woodlands, coastal prairies and marshes',
    story: 'Red wolves once ranged from Texas to New York. The remaining wild population lives in eastern North Carolina, where the size of each pack’s territory depends in part on how much prey it can find.',
    source: 'U.S. Fish & Wildlife Service', url: 'https://www.fws.gov/species/red-wolf-canis-rufus',
    alt: 'A red wolf standing in a woodland clearing'
  }
]

export const tools = [
  { id: 'genome', label: 'Genome comparison', icon: Dna, description: 'Compare two DNA sequences and inspect their alignment.', hint: 'FASTA · DNA' },
  { id: 'population', label: 'Population diversity', icon: UsersRound, description: 'Explore genetic variation across a group of samples.', hint: 'Multi-sample FASTA · Population simulator' },
  { id: 'habitat', label: 'Habitat intelligence', icon: Trees, description: 'Test environmental conditions for the Asian elephant.', hint: 'Random Forest · climate' },
  { id: 'review', label: 'Safety review', icon: ShieldCheck, description: 'Record evidence, assumptions and study limitations.', hint: 'Research notes' },
]
export const pages = [
  { id: 'home', label: 'Overview', icon: House },
  { id: 'species', label: 'Species explorer', icon: Binoculars },
  ...tools,
  { id: 'reports', label: 'Research reports', icon: Files },
  { id: 'workspace', label: 'Workspace', icon: PanelsTopLeft },
]
export const findPage = id => pages.find(p => p.id === id)
export const currentPage = () => findPage(window.location.hash.slice(1))?.id || 'home'
export const imageSources = { elephant: './wildedge-elephant.png', pair: './forest-pair.png' }
