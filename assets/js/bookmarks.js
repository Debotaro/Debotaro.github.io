// Keep links from earlier resumes and project pages working.
{
  const destinations = {
    work: '/work.html',
    engineering: '/work.html',
    projects: '/work.html',
    studio: '/work/studio.html',
    contact: '/contact.html',
    about: '/about.html',
    'case-portfolio': '/',
    lab: '/archive.html',
    'case-atlas': '/work/atlas.html',
    'case-aura': '/work/aura.html',
    'case-bongaigaon-times': '/work/bongaigaon-times.html',
    'case-evidence-desk': '/work/evidence-desk.html',
    'case-flow-ledger': '/work/flow-ledger.html',
    'case-learning': '/work/learning.html',
    'case-nova-world': '/work/nova-world.html',
    'case-nova': '/work/nova.html',
    'case-rasa': '/work/rasa.html',
    'case-relay': '/work/relay.html',
    'case-studio': '/work/studio.html',
    'case-vanta': '/work/vanta.html',
  };
  const key = location.hash.slice(1);
  if (Object.hasOwn(destinations, key)) location.replace(destinations[key]);
}
