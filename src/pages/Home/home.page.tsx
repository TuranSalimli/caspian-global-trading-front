import { usePage } from '../../hooks/usePage'
import HomeHeroComponent from './components/HomeHero/home-hero.component'
import LogoStoryComponent from './components/LogoStory/logo-story.component'
import StatsComponent from '../../components/Stats/stats.component'
import FeaturedComponent from './components/Featured/featured.component'
import CategoriesComponent from './components/Categories/categories.component'
import StudioTeaserComponent from './components/StudioTeaser/studio-teaser.component'
import CtaBand from '../../components/CtaBand/cta-band.component'

export default function HomePage() {
  usePage()
  return (
    <>
      <HomeHeroComponent />
      <FeaturedComponent />
      <LogoStoryComponent />
      <StatsComponent />
      <CategoriesComponent />
      <StudioTeaserComponent />
      <CtaBand />
    </>
  )
}
