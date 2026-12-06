<script setup lang="ts">
import type { CircleMarker, Map as LeafletMap } from 'leaflet'
import type { LatLng } from '~/composables/useCurrentLocation'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Tap the map to place a tree. v-model is the chosen point (or null); when it
// changes from outside (e.g. "Use my location"), the map moves to it.
const model = defineModel<LatLng | null>({ default: null })

// Opens on The Hague, where most troupes are, until a point is chosen.
const START: [number, number] = [52.0705, 4.3007]

const container = useTemplateRef<HTMLElement>('container')
let map: LeafletMap | null = null
let marker: CircleMarker | null = null
// Set by a tap on the map, so that point doesn't also recentre the view.
let pickedOnMap = false

function drawMarker(recentre: boolean) {
  if (!map) { return }
  marker?.remove()
  marker = null
  if (!model.value) { return }
  marker = L.circleMarker([model.value.lat, model.value.lng], {
    radius: 10,
    color: '#14532d',
    fillColor: '#16a34a',
    fillOpacity: 0.9,
    weight: 2,
  }).addTo(map)
  if (recentre) { map.setView([model.value.lat, model.value.lng], Math.max(map.getZoom(), 17)) }
}

// Created when the element appears, not in onMounted: Nuxt's .client wrapper
// renders the template a tick after mounting (see TreeMap.client.vue).
watch(container, (el) => {
  if (!el || map) { return }
  map = L.map(el).setView(model.value ? [model.value.lat, model.value.lng] : START, model.value ? 17 : 12)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map)
  map.on('click', (e) => {
    pickedOnMap = true
    model.value = { lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) }
  })
  drawMarker(false)
}, { immediate: true, flush: 'post' })

watch(model, (point, old) => {
  // A tap on the map shouldn't jump the view; a point set from outside should.
  drawMarker(!pickedOnMap && !!point && (point.lat !== old?.lat || point.lng !== old?.lng))
  pickedOnMap = false
})

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
</script>

<template>
  <div ref="container" class="h-full w-full" />
</template>
