{
  for (const b of document.querySelectorAll('.scopy')) {
    const label = b.textContent;
    b.addEventListener('click', async () => {
      const a = b.parentElement.querySelector('.slink');
      try {
        await navigator.clipboard.writeText(a.href);
        b.textContent = b.dataset.done;
      } catch (e) {
        getSelection().selectAllChildren(a);
        b.textContent = document.execCommand('copy') ? b.dataset.done : b.dataset.fail;
      }
      setTimeout(() => { b.textContent = label; }, 2500);
    });
  }
}