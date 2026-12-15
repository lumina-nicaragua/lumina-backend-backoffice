/** @jsxImportSource react */
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Button,
  Hr,
  Preview,
} from '@react-email/components';

interface LuminaWelcomeResetEmailProps {
  name: string;
  email: string;
  resetUrl: string;
  previewText?: string;
  heading?: string;
  intro?: string;
  buttonText?: string;
}

export const LuminaWelcomeResetEmail = ({ name, email, resetUrl, previewText, heading, intro, buttonText }: LuminaWelcomeResetEmailProps) => {
  return (
    <Html>
      <Head />
      <Preview>{previewText ?? 'Bienvenido a Lúmina — Establezca su contraseña'}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Text style={brandText}>LÚMINA</Text>
            <Text style={subbrandText}>PLATAFORMA EDUCATIVA</Text>
          </Section>

          <Section style={contentSection}>
            <Text style={greetingText}>{heading ?? `¡Bienvenido/a, ${name}! 👋`}</Text>
            <Text style={paragraph}>
              {intro ?? (<>Se ha creado su cuenta en <strong>Lúmina</strong>. Para completar el registro, debe establecer una contraseña utilizando el siguiente enlace.</>)}
            </Text>
            <Text style={paragraph}>Este enlace es seguro y expirará en una hora.</Text>

            <Section style={resetButtonContainer}>
              <Button style={primaryButton} href={resetUrl}>
                {buttonText ?? 'Establecer contraseña'}
              </Button>
            </Section>

            <Hr style={divider} />
            <Text style={footerHelpText}>
              Si no solicitó este enlace, puede ignorar este correo.
            </Text>
          </Section>

          <Section style={footerSection}>
            <Text style={footerText}>&copy; {new Date().getFullYear()} Plataforma Educativa Lúmina.</Text>
            <Text style={footerSubtext}>Este es un correo automático.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const main = { backgroundColor: '#f8fafc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', padding: '40px 0' };
const container = { backgroundColor: '#ffffff', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', maxWidth: '600px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)' };
const headerSection = { background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', backgroundColor: '#4f46e5', padding: '36px 40px', textAlign: 'center' as const };
const brandText = { color: '#ffffff', fontSize: '28px', fontWeight: '800', letterSpacing: '1px', margin: '0' };
const subbrandText = { color: '#c7d2fe', fontSize: '12px', fontWeight: '600', letterSpacing: '2px', margin: '4px 0 0 0' };
const contentSection = { padding: '36px 40px' };
const greetingText = { fontSize: '20px', fontWeight: '700', color: '#0f172a', margin: '0 0 16px 0' };
const paragraph = { fontSize: '15px', lineHeight: '1.6', color: '#475569', margin: '0 0 16px 0' };
const resetButtonContainer = { textAlign: 'center' as const, margin: '24px 0' };
const primaryButton = { backgroundColor: '#4f46e5', color: '#ffffff', fontSize: '15px', fontWeight: 'bold', padding: '14px 32px', borderRadius: '8px', textDecoration: 'none', display: 'inline-block' };
const divider = { borderColor: '#e2e8f0', margin: '24px 0 16px 0' };
const footerHelpText = { fontSize: '13px', color: '#64748b', lineHeight: '1.5', margin: '0' };
const footerSection = { backgroundColor: '#f8fafc', padding: '24px 40px', textAlign: 'center' as const, borderTop: '1px solid #e2e8f0' };
const footerText = { fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0' };
const footerSubtext = { fontSize: '11px', color: '#cbd5e1', margin: '0' };
