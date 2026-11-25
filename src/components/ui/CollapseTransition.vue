<script setup lang="ts">
/**
 * 通用可复用折叠展开过渡容器（基于 Vue 3 Transition），
 * 为所有隐藏/显示区域及可收起分组提供平滑的高度与透明度动画。
 */
function onBeforeEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = '0'
  htmlEl.style.opacity = '0'
  htmlEl.style.overflow = 'hidden'
}

function onEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.transition = 'height 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease'
  void htmlEl.offsetHeight
  htmlEl.style.height = `${htmlEl.scrollHeight}px`
  htmlEl.style.opacity = '1'
}

function onAfterEnter(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
  htmlEl.style.opacity = ''
  htmlEl.style.overflow = ''
  htmlEl.style.transition = ''
}

function onBeforeLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = `${htmlEl.scrollHeight}px`
  htmlEl.style.opacity = '1'
  htmlEl.style.overflow = 'hidden'
}

function onLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.transition = 'height 180ms cubic-bezier(0.4, 0, 1, 1), opacity 140ms ease'
  void htmlEl.offsetHeight
  htmlEl.style.height = '0'
  htmlEl.style.opacity = '0'
}

function onAfterLeave(el: Element) {
  const htmlEl = el as HTMLElement
  htmlEl.style.height = ''
  htmlEl.style.opacity = ''
  htmlEl.style.overflow = ''
  htmlEl.style.transition = ''
}
</script>

<template>
  <Transition
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @enter-cancelled="onAfterEnter"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
    @leave-cancelled="onAfterLeave"
  >
    <slot />
  </Transition>
</template>
