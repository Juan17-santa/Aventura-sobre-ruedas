import { AdventureSection } from '../features/adventure/AdventureSection'
import { CollectionSection } from '../features/collection/CollectionSection'
import { CustomizerSection } from '../features/customizer/CustomizerSection'
import { GarageSection } from '../features/garage/GarageSection'
import { NarrativeSection } from '../features/narrative/NarrativeSection'
import { SiteFooter } from '../components/layout/SiteFooter'
import { SiteHeader } from '../components/layout/SiteHeader'
import { useSmoothScroll } from './useSmoothScroll'
import { useState } from 'react'
import { original } from '../features/customizer/configuration'
import { useAdventure } from '../features/adventure/useAdventure'

export default function App() {
  useSmoothScroll()
  const [config, setConfig] = useState(original)
  const adventure = useAdventure()

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <GarageSection />
        <NarrativeSection />
        <CollectionSection />
        <CustomizerSection config={config} onChange={setConfig}
          canStart={adventure.run.status === 'idle'} onStart={() => adventure.start(config)} />
        <AdventureSection run={adventure.run} dispatch={adventure.dispatch} onNew={() => {
          setConfig(original)
          adventure.reset()
        }} />
      </main>
      <SiteFooter />
    </>
  )
}