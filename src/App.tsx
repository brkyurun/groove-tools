import { AccountNotice } from './account/AccountNotice'
import { FreeMode } from './free/FreeMode'
import { LearnMode } from './learn/LearnMode'
import { PracticeMode } from './practice/PracticeMode'
import { useRoute } from './state/route'
import type { Preferences } from './state/storage'
import { usePreferences } from './state/usePreferences'

export interface ModeProps {
  preferences: Preferences
  prefer: (part: Partial<Preferences>) => void
}

export function App() {
  const route = useRoute()
  const settings = usePreferences()

  return (
    <div className="app">
      <AccountNotice />
      {route.mode === 'learn' ? (
        <LearnMode {...settings} lesson={route.lesson} step={route.step} />
      ) : route.mode === 'practice' ? (
        <PracticeMode {...settings} activity={route.activity} />
      ) : (
        <FreeMode {...settings} />
      )}
    </div>
  )
}
