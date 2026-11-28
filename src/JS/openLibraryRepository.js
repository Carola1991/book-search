/* Repository pattern: the only place that knows Open Library URLs */
/* The HTTP client is injected, so UI and service never touch axios directly and tests can pass a simulated client */
export class OpenLibraryRepository {
  constructor(http) { this.http = http; }
  async fetchSubject(slug, offset = 0, limit = 24) {
    const { data } = await this.http.get(`/subjects/${slug}.json`, { params: { limit, offset } });
    return data;
  }
  /* Works matching a Solr query */
  async searchWorks(q, sort, offset = 0, limit = 24) {
    const { data } = await this.http.get('/search.json', { params: { q, sort, fields: 'key,title,author_name', limit, offset } });
    return data;
  }
  async fetchWork(key) {
    const { data } = await this.http.get(`${key}.json`);
    return data;
  }
}
