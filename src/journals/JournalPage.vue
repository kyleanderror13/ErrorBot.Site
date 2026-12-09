<template>
  <div class="view-container">
    <PageHeader title="Journals" icon="pi-list-check">
      <template #actions>
        <button v-if="isMobile && showDetail" class="back-btn" @click="showDetail = false">
          <i class="pi pi-arrow-up" />
        </button>
      </template>      
    </PageHeader>
    
    <div class="content-area" :class="{ 'mobile-mode': isMobile }">
      <Transition :name="isMobile ? 'panel-left' : 'none'">
        <aside v-show="!isMobile || !showDetail" class="user-list" :class="{ 'panel-full': isMobile }">
          <div v-for="user in collectionUsers" :key="user.userName" class="user-card" :class="{ active: selectedUser?.userName === user.userName }" @click="selectUser(user)">
            <span class="user-name" v-tooltip.bottom="user.userName">{{ user.userName }}</span>

            <div class="user-collected">{{ user.collectedCount }} COLLECTED</div>

            <div v-if="isMobile" class="user-back-chevron">
              <i class="pi pi-chevron-right" />
            </div>
          </div>

          <div v-if="!collectionUsers.length" class="empty-list">
            <i class="pi pi-shield" />
            <p>No journals available.</p>
          </div>
        </aside>
      </Transition>      

      <Transition :name="isMobile ? 'panel-right' : 'none'">
        <section
          v-show="!isMobile || showDetail"
          class="collection-detail"
          :class="{ 'panel-full': isMobile }"
        >
          <template v-if="userSources">
            <div v-for="source in userSources" :key="source.source">
              <div class="collection-card">
                <div class="collection-source">
                  {{ formatSource(source.source).toUpperCase() }}
                </div>
                <div class="collection-completion">
                  {{ formatCompletion(source) }}
                </div>
              </div>

              <div class="entry-list">

                <div v-for="entry in source.entries" :key="entry.name" class="entry-card">
                  <img :src="`/data/journals/sources/${source.source}/${formatEntryImage(entry.name)}.png`" />
                  <span class="entry-label">
                    {{ formatEntryText(entry) }}
                  </span>
                  <span v-if="entry.description" class="entry-description">
                    {{ "(" + entry.description + ")" }}
                  </span>
                </div>

              </div>
            </div>
          </template>

          <div v-else-if="!isMobile" class="empty-detail">
            <i class="pi pi-arrow-left" />
            <p>Select a user to view their journal.</p>
          </div>          
        </section>
      </Transition>      
    </div>
  </div>
</template>

<script setup lang="ts">

import { ref, onMounted, onUnmounted } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import type { JournalCollectionSource, JournalCollectionUser, JournalUserSource, JournalUserEntry, JournalEntrySource } from '@/journals/JournalTypes'

const showDetail = ref(false)
const isMobile = ref(false);

const loading = ref(true)
const userLoading = ref(false);

const collectionSources = ref<JournalCollectionSource[]>([]);
const collectionUsers = ref<JournalCollectionUser[]>([]);
const selectedUser = ref<JournalCollectionUser>();
const userSources = ref<JournalUserSource[]>([]);

const MOBILE_BREAKPOINT = 768

function checkMobile() {
  isMobile.value = window.innerWidth < MOBILE_BREAKPOINT
}

onMounted(async () => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
  await loadData();
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
});

async function loadData() {
  loading.value = true
  try {
    const res = await fetch('/data/journals/journal-collection.json')
    if (!res.ok) throw new Error()
    const json = await res.json()
    collectionSources.value = json.sources ?? []
    collectionUsers.value = json.users ?? []
  } catch {
    collectionSources.value = []
    collectionUsers.value = []
  } finally {
    loading.value = false
  }
}

async function selectUser(user: JournalCollectionUser) {
  selectedUser.value = user
  userLoading.value = true

  if (isMobile.value) showDetail.value = true

  try {
    const userResource = await fetch(`/data/journals/users/${user.userName}.json`);
    const userJson = await userResource.json();

    userSources.value = userJson.sources ?? [];
  } finally {
    userLoading.value = false;
  }
}

function formatSource(source: JournalEntrySource): string {
  switch (source) {
    case 'hollow-knight-journal': return 'Hollow Knight Journal'
    case 'hollow-knight-abilities': return 'Hollow Knight Abilities'
    case 'hollow-knight-characters' : return 'Hollow Knight Characters'
    case 'hollow-knight-charms': return 'Hollow Knight Charms'
    case 'hollow-knight-silksong-journal': return 'Hollow Knight: Silksong Journal'
    case 'hollow-knight-silksong-abilities': return 'Hollow Knight: Silksong Abilities'
    case 'hollow-knight-silksong-characters': return 'Hollow Knight: Silksong Characters'
    case 'hollow-knight-silksong-crests': return 'Hollow Knight: Silksong Crests'
    case 'hollow-knight-silksong-tools': return 'Hollow Knight: Silksong Tools'
    case 'ryan-gosling-characters': return 'Ryan Gosling Roles'
  }
}

function formatCompletion(source: JournalUserSource): string {
  if (!collectionSources)
    return "";

  var collectionSource = collectionSources.value.find((collectionSource) => collectionSource.source == source.source);
  if (!collectionSource)
    return "";

  const Percent = (100 * source.entries.length / collectionSource.totalCount).toFixed(0);
  const TotalCount = collectionSource.totalCount.toString();

  return source.entries.length.toString() + "/" + TotalCount + " (" + Percent + "%)"
}

function formatEntryImage(name: string): string {
  return name.replaceAll(" & ", " and ").replaceAll(" ", "_").replaceAll(".", "").toLowerCase();
}

function formatEntryText(entry: JournalUserEntry): string {
  var Result = entry.name;

  if (entry.count > 1)
    Result += " (x" + entry.count.toString() + ")";

  return Result;
}

</script>

<style scoped>
.view-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: var(--brand-bg);
}

.content-area {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.content-area.mobile-mode {
  overflow: hidden;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  background: var(--brand-surface-2);
  border: 1px solid var(--brand-border);
  border-radius: 6px;
  color: var(--brand-text-muted);
  font-size: 13px;
  font-family: var(--font-body);
  cursor: pointer;
  transition: all 0.15s;
}

.user-list {
  width: 260px;
  min-width: 260px;
  border-right: 1px solid var(--brand-border);
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: var(--brand-surface);
  flex-shrink: 0;
}

.user-list.panel-full {
  width: 100%;
  min-width: 0;
  border-right: none;
  position: absolute;
  inset: 0;
}

.user-card {
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid var(--brand-border);
  cursor: pointer;
  transition: all 0.15s;
  background: var(--brand-surface-2);
  position: relative;
}

.user-card:hover {
  border-color: var(--brand-purple);
  background: var(--brand-surface-3);
}

.user-card.active {
  border-color: var(--brand-purple);
  background: color-mix(in srgb, var(--brand-purple) 12%, var(--brand-surface-2));
}

.user-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.user-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 16px;
  color: var(--brand-text);
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.user-collected {
  font-size: 12px;
  color: var(--brand-text-muted);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;  
}

.user-back-chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--brand-text-muted);
  font-size: 12px;
  opacity: 0.5;
}

.collection-detail {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.collection-card {
  padding: 16px 14px;
  border-radius: 8px 8px 0px 0px;
  border: 1px solid var(--brand-border);
  transition: all 0.15s;
  background: var(--brand-surface-2);
  position: relative;
  width: 100%;
}

.collection-source {
  font-size: 22px;
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.collection-completion {
  font-size: 14px;
  font-weight: medium;
  color: grey;
}

.entry-card {
  border: 1px solid var(--brand-border);
  background: var(--brand-surface);
  font-size: 16px;
  display: flex;
  align-items: center;
}

.entry-card img {
  width: 70px;
  height: 70px;
  padding: 8px;
  object-fit: contain;
}

.entry-label {
  margin-left: 8px;
  text-overflow: ellipsis;
}

.entry-description {
  margin-left: 4px;
  color: grey;
}

.empty-detail {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: var(--brand-text-muted);
  gap: 12px;
  font-size: 14px;
}

.empty-detail .pi {
  font-size: 28px;
  color: var(--brand-border);
}

</style>
