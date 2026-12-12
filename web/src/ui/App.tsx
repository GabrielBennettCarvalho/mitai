import { Link, useLocation } from '../router.tsx'
import { Message } from './components/Message.tsx'
import { AppFrame } from './layout/AppFrame.tsx'
import { LibraryPage } from './library/LibraryPage.tsx'
import { LibraryProvider } from './library/LibraryProvider.tsx'
import { SearchPage } from './search/SearchPage.tsx'

export function App() {
  return (
    <LibraryProvider>
      <AppFrame>
        <Page path={useLocation().pathname} />
      </AppFrame>
    </LibraryProvider>
  )
}

function Page({ path }: { path: string }) {
  switch (path) {
    case '/':
      return <LibraryPage />
    case '/search':
      return <SearchPage />
    default:
      return (
        <Message title="There's no page at this address" action={<Link href="/">Go to your library</Link>} />
      )
  }
}
