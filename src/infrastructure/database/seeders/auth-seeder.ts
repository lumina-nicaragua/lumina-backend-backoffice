import 'reflect-metadata'
import { randomBytes } from 'crypto'
import mongoose from 'mongoose'
import { UserRootModel } from '../models/root-user-model'
import { ResponsableModel } from '../models/responsable-model'
import { PasswordResetTokenModel } from '../models/password-reset-token-model'
import { InstitutionModel } from '../models/institution-model'
import { UserInstitutionModel } from '../models/user-institution-model'
import { createHash } from '@/utils/encrypt'
import { environments } from '@/utils/constanst'
import { Container } from 'typedi'
import { ResendEmailAdapter } from '@/infrastructure/adapters/email'
import { LuminaResponsableWelcomeResetEmail } from '@/infrastructure/adapters/email/templates/welcome-responsable-reset'

async function seedAuth() {
  const {
    SEED_ROOT_EMAIL,
    SEED_ROOT_PASSWORD,
    SEED_INSTITUTION_NAME,
    SEED_INSTITUTION_EMAIL,
    SEED_INSTITUTION_PASSWORD,
    SEED_PADRE_EMAIL
  } = environments
  if (
    !SEED_ROOT_EMAIL ||
    !SEED_ROOT_PASSWORD ||
    !SEED_INSTITUTION_NAME ||
    !SEED_INSTITUTION_EMAIL ||
    !SEED_INSTITUTION_PASSWORD ||
    !SEED_PADRE_EMAIL
  ) {
    throw new Error('No se han configurado todas las variables de entorno necesarias para el seeding.')
  }

  console.log('Iniciando seeder de autenticación...')

  try {
    if (!environments.DB) {
      throw new Error('La variable de entorno DB no está configurada.')
    }

    await mongoose.connect(environments.DB)
    console.log('Conexión exitosa a la base de datos para seeding')

    // 1. Seed User Root (Admin General)
    const rootEmail = SEED_ROOT_EMAIL
    const rootPassword = SEED_ROOT_PASSWORD

    const existingRoot = await UserRootModel.findOne({ email: rootEmail })
    if (existingRoot) {
      console.log(`El usuario Root (${rootEmail}) ya existe en la base de datos.`)
    } else {
      await UserRootModel.create({
        name: 'Administrador Root',
        email: rootEmail,
        password: createHash(rootPassword),
        status: 'active',
      })
      console.log(`Usuario Root creado exitosamente: ${rootEmail}`)
    }

    // 2. Seed Institution & User Institution (Admin Institución)
    const instName = SEED_INSTITUTION_NAME
    let institution = await InstitutionModel.findOne({ name: instName })

    if (!institution) {
      institution = await InstitutionModel.create({
        name: instName,
        status: 'active',
      })
      console.log(`Institución demo creada exitosamente: "${instName}"`)
    } else {
      console.log(`La institución "${instName}" ya existe en la base de datos.`)
    }

    const instEmail = SEED_INSTITUTION_EMAIL
    const instPassword = SEED_INSTITUTION_PASSWORD

    const existingUserInst = await UserInstitutionModel.findOne({ email: instEmail })
    if (existingUserInst) {
      console.log(`El usuario de Institución (${instEmail}) ya existe en la base de datos.`)
    } else {
      await UserInstitutionModel.create({
        name: 'Administrador Institucional',
        email: instEmail,
        password: createHash(instPassword),
        institution: institution,
        status: 'active',
      })
      console.log(`Usuario de Institución creado exitosamente: ${instEmail}`)
    }

    // 3. Seed Responsable (Padre) with login
    const padreEmail = SEED_PADRE_EMAIL

    const existingResponsable = await ResponsableModel.findOne({ email: padreEmail })
    if (existingResponsable) {
      console.log(`El responsable (${padreEmail}) ya existe en la base de datos.`)
    } else {
      const responsable = await ResponsableModel.create({
        fullName: 'Padre Principal',
        identification: 'PADRE-001',
        email: padreEmail,
        phoneNumber: '+1 555 000 0000',
        direction: 'Quito',
        isEmergencyContact: false,
        type: 'father',
      })
      console.log(`Responsable creado exitosamente: ${padreEmail}`)

      const resetToken = randomBytes(32).toString('hex')
      await PasswordResetTokenModel.create({
        userId: responsable._id,
        type: 'responsable',
        token: resetToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      })

      const resetUrl = `${environments.FRONTEND_URL}/reset-password?token=${resetToken}`
      const emailService = Container.get(ResendEmailAdapter)
      await emailService.sendEmail(
        {
          to: responsable.email ?? padreEmail,
          subject: 'Bienvenido a Lúmina — Establezca su contraseña',
        },
        LuminaResponsableWelcomeResetEmail({
          name: responsable.fullName,
          email: responsable.email ?? padreEmail,
          resetUrl
        })
      )
    }

  console.log('Seeding de autenticación completado con éxito.')
  } catch (error) {
    console.error('Error ejecutando el seeder de autenticación:', error)
    process.exitCode = 1
  } finally {
    await mongoose.connection.close()
    console.log('Conexión a la base de datos cerrada.')
  }
}

seedAuth()
