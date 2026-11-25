import { createRouter, createWebHashHistory } from 'vue-router'
import EditorPage from '@/playground/EditorPage.vue'
import PreviewPage from '@/playground/PreviewPage.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/editor'
    },
    {
      path: '/editor',
      name: 'ChartEditorPage',
      component: EditorPage
    },
    {
      path: '/preview',
      name: 'ChartPreviewPage',
      component: PreviewPage
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/editor'
    }
  ]
})
