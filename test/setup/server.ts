import { beforeEach } from 'vitest'
import * as badges from '../../server/utils/badges'
import * as communityAccess from '../../server/utils/communityAccess'
import * as communityFields from '../../server/utils/communityFields'
import * as competitionsServer from '../../server/utils/competitions'
import * as email from '../../server/utils/email'
import * as feed from '../../server/utils/feed'
import * as images from '../../server/utils/images'
import * as photos from '../../server/utils/photos'
import * as rank from '../../server/utils/rank'
import * as rateLimit from '../../server/utils/rateLimit'
import * as slugify from '../../server/utils/slugify'
import * as text from '../../server/utils/text'
import * as viewer from '../../server/utils/viewer'
import * as co2 from '../../shared/utils/co2'
import * as communities from '../../shared/utils/communities'
import * as competitions from '../../shared/utils/competitions'
import * as treeLogRules from '../../shared/utils/treeLogRules'
import { installNitroGlobals, resetNitroGlobals } from '../helpers/nitro'

installNitroGlobals()

// Nitro auto-imports server/utils into every handler. These are pure helpers
// with their own tests, so install the real ones. (sendEmail does nothing
// without RESEND_API_KEY, which tests never set.) Utilities that touch auth or
// the database, such as requireAdmin and authUserId, are stubbed per test.
// requireViewer is real too: it goes through the stubbed authUserId and the
// mocked client, so tests drive it the same way. enforceRateLimit goes through
// the mocked client's rpc, which allows the request unless a test says otherwise.
Object.assign(globalThis, badges, co2, communities, communityAccess, communityFields, competitions, competitionsServer, email, feed, images, photos, rank, rateLimit, slugify, text, treeLogRules, viewer)

beforeEach(() => {
  resetNitroGlobals()
})
