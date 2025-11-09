import PreferenceSurvey from '../../components/app.index'

export const metadata = {
  title: 'Preferences',
}

export default function PreferencesPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Thiết lập sở thích</h1>
      <PreferenceSurvey />
    </main>
  )
}
