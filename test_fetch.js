fetch('https://purplebluehouse.com/service-detail/stc')
  .then(res => res.text())
  .then(html => {
    // extract script tags
    const scripts = html.match(/<script.*?src="(.*?)".*?><\/script>/g);
    console.log(scripts);
  })
  .catch(err => console.error(err));
