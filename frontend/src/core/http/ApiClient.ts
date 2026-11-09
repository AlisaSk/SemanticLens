export interface ApiClient {
  get<Response>(path: string): Promise<Response>
  postJson<Response>(path: string, body: unknown): Promise<Response>
  postForm<Response>(path: string, form: FormData): Promise<Response>
}
