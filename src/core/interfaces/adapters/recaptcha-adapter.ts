export interface IRecaptchaAdapter {
  verify(token: string): Promise<void>
}
