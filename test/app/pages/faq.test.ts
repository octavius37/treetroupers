import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import Faq from '~/pages/faq.vue'

describe('FAQ page', () => {
  it('has a question for each anchor the site links to', async () => {
    const wrapper = await mountSuspended(Faq)
    // Linked from the plant forms, the community page and the earn form.
    for (const id of ['proof', 'native-trees', 'earned-totals', 'communities']) {
      expect(wrapper.find(`details#${id}`).exists(), id).toBe(true)
    }
  })

  it('states the logging window from the shared rule', async () => {
    const wrapper = await mountSuspended(Faq)
    expect(wrapper.find('details#how-recent').text()).toContain(`last ${LOG_WINDOW_MONTHS} months`)
  })

  it('opens external links in a new tab without passing on the opener', async () => {
    const wrapper = await mountSuspended(Faq)
    const external = wrapper.findAll('a[href^="https://"]')
    expect(external.length).toBeGreaterThan(0)
    for (const link of external) {
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('rel')).toContain('noopener')
    }
  })
})
