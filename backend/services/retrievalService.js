const fetchPubMed = async (query, size = 50) => {
  try {
    // Step 1: Search
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${size}&sort=pub+date&retmode=json`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    const idList = searchData.esearchresult.idlist;

    if (!idList || idList.length === 0) return [];

    // Step 2: Summary (efetch returns XML by default, esummary returns JSON)
    const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idList.join(',')}&retmode=json`;
    const summaryRes = await fetch(summaryUrl);
    const summaryData = await summaryRes.json();
    
    return Object.values(summaryData.result).filter(i => i.uid).map(i => ({
      title: i.title,
      authors: i.authors.map(a => a.name),
      year: i.pubdate.substring(0, 4),
      platform: 'PubMed',
      url: `https://pubmed.ncbi.nlm.nih.gov/${i.uid}/`,
      snippet: i.fulljournalname
    }));
  } catch (err) {
    console.error('PubMed Error:', err.message);
    return [];
  }
};

const fetchOpenAlex = async (query, size = 50) => {
  try {
    const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${size}&sort=relevance_score:desc`;
    const res = await fetch(url);
    const data = await res.json();
    return data.results.map(i => ({
      title: i.display_name,
      authors: i.authorships.map(a => a.author.display_name),
      year: i.publication_year.toString(),
      platform: 'OpenAlex',
      url: i.doi || i.id,
      snippet: i.abstract_inverted_index ? 'Abstract available' : '' // Simplification
    }));
  } catch (err) {
    console.error('OpenAlex Error:', err.message);
    return [];
  }
};

const fetchClinicalTrials = async (disease, query, size = 20) => {
  try {
    const q = disease ? `query.cond=${encodeURIComponent(disease)}&query.term=${encodeURIComponent(query)}` : `query.term=${encodeURIComponent(query)}`;
    const url = `https://clinicaltrials.gov/api/v2/studies?${q}&pageSize=${size}&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    
    return data.studies.map(s => {
      const section = s.protocolSection;
      return {
        title: section.identificationModule.officialTitle || section.identificationModule.briefTitle,
        recruitingStatus: section.statusModule.overallStatus,
        location: section.contactsLocationsModule?.locations?.[0]?.facility || 'N/A',
        year: section.statusModule.startDateStruct?.value?.substring(0, 4) || 'N/A',
        platform: 'ClinicalTrials.gov',
        url: `https://clinicaltrials.gov/study/${section.identificationModule.nctId}`,
        snippet: section.descriptionModule?.briefSummary || ''
      };
    });
  } catch (err) {
    console.error('ClinicalTrials Error:', err.message);
    return [];
  }
};

const getAggregatedResearch = async (disease, query) => {
  const [pubmed, openalex, trials] = await Promise.all([
    fetchPubMed(`${disease} ${query}`),
    fetchOpenAlex(`${disease} ${query}`),
    fetchClinicalTrials(disease, query)
  ]);

  return {
    publications: [...pubmed, ...openalex].sort((a, b) => b.year - a.year),
    clinicalTrials: trials
  };
};

module.exports = { getAggregatedResearch };
