import { Service } from 'typedi'
import { IRecaptchaAdapter } from '@/core/interfaces/adapters/recaptcha-adapter'
import { environments } from '@/utils/constanst'
import { RecaptchaVerifyResponse } from '@/core/interfaces/output/captcha'

@Service()
export class RecaptchaAdapter implements IRecaptchaAdapter {
  private readonly verifyUrl = 'https://www.google.com/recaptcha/api/siteverify'

  async verify(token: string): Promise<void> {
    if (!environments.RECAPTCHA_SECRET_KEY) {
      throw new Error('reCAPTCHA no está configurado en el servidor (RECAPTCHA_SECRET_KEY)')
    }

    const body = new URLSearchParams({
      secret: environments.RECAPTCHA_SECRET_KEY,
      response: token,
    })

    const response = await fetch(this.verifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })

    if (!response.ok) {
      throw new Error('No se pudo verificar el reCAPTCHA con Google')
    }

    const data = (await response.json()) as RecaptchaVerifyResponse
    if (!data.success) {
      throw new Error('Verificación reCAPTCHA inválida o expirada')
    }
  }
}
