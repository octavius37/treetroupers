import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { earliestLogDate, todayDate } from '~~/shared/utils/treeLogRules'
import HonestyCheck from '~/components/HonestyCheck.vue'
import PhotoUpload from '~/components/PhotoUpload.vue'
import PlantDonated from '~/pages/dashboard/plant-donated.vue'
import PlantEarned from '~/pages/dashboard/plant-earned.vue'
import Plant from '~/pages/dashboard/plant.vue'

// No signed-in user, so each form's onMounted lookups return straight away and
// the form renders empty.
mockNuxtImport('useAuthUserId', () => () => ref(null))
mockNuxtImport('useSupabaseClient', () => () => ({}))

const PHOTO_URL = 'http://127.0.0.1:54421/storage/v1/object/public/tree-photos/auth-user-1/photo.jpg'

// Ticks the "I did this myself" box, which every form needs before submitting.
async function confirm(wrapper: Awaited<ReturnType<typeof mountSuspended>>) {
  await wrapper.findComponent(HonestyCheck).find('input[type="checkbox"]').setValue(true)
  await nextTick()
}

describe.each([
  ['plant', Plant],
  ['plant-donated', PlantDonated],
  ['plant-earned', PlantEarned],
])('%s form', (_name, page) => {
  it('disables submit until a photo is attached', async () => {
    // The photo is the proof an admin reviews before paying points, and the
    // endpoint refuses a log without one.
    const wrapper = await mountSuspended(page)
    const submit = () => wrapper.find('button[type="submit"]')
    const photo = wrapper.findComponent(PhotoUpload)
    expect(submit().attributes('disabled')).toBeDefined()

    photo.vm.$emit('update:modelValue', PHOTO_URL)
    await confirm(wrapper)
    expect(submit().attributes('disabled')).toBeUndefined()

    photo.vm.$emit('update:modelValue', null)
    await nextTick()
    expect(submit().attributes('disabled')).toBeDefined()
  })

  it('disables submit while a photo is uploading', async () => {
    // Submitting mid-upload would save the log with the previous photo, and the
    // new upload's URL is dropped when the form is replaced by the success panel.
    const wrapper = await mountSuspended(page)
    const submit = () => wrapper.find('button[type="submit"]')
    const photo = wrapper.findComponent(PhotoUpload)
    photo.vm.$emit('update:modelValue', PHOTO_URL)
    await confirm(wrapper)
    expect(submit().attributes('disabled')).toBeUndefined()

    photo.vm.$emit('update:uploading', true)
    await nextTick()
    expect(submit().attributes('disabled')).toBeDefined()

    photo.vm.$emit('update:uploading', false)
    await nextTick()
    expect(submit().attributes('disabled')).toBeUndefined()
  })

  it('disables submit until the member confirms they did it themselves', async () => {
    const wrapper = await mountSuspended(page)
    const submit = () => wrapper.find('button[type="submit"]')
    wrapper.findComponent(PhotoUpload).vm.$emit('update:modelValue', PHOTO_URL)
    await nextTick()
    expect(submit().attributes('disabled')).toBeDefined()

    await confirm(wrapper)
    expect(submit().attributes('disabled')).toBeUndefined()
  })

  it('only offers dates from the last 3 months', async () => {
    const wrapper = await mountSuspended(page)
    const date = wrapper.find('input[type="date"]')
    expect(date.attributes('min')).toBe(earliestLogDate())
    expect(date.attributes('max')).toBe(todayDate())
  })
})
