document.addEventListener('DOMContentLoaded',function(){
  var navToggle=document.getElementById('navToggle');
  var mainNav=document.getElementById('mainNav');
  if(navToggle && mainNav){
    navToggle.addEventListener('click',function(){
      var expanded=this.getAttribute('aria-expanded')==='true';
      this.setAttribute('aria-expanded',!expanded);
      mainNav.style.display = expanded ? '' : 'block';
    });
  }

  var form=document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=form.name.value.trim();
      var phone=form.phone.value.trim();
      var message=form.message.value.trim();
      var status = document.getElementById('formStatus');
      if(!name||!phone||!message){
        if(status) status.textContent = 'Пожалуйста, заполните все поля.';
        else alert('Пожалуйста, заполните все поля.');
        return;
      }

      // If form is configured for Formspree, submit via fetch
      try{
        var action = (form.getAttribute('action')||'').trim();
        if(action && action.includes('formspree.io')){
          var fd = new FormData(form);
          // Ensure replyto contains something useful
          if(!fd.get('_replyto')) fd.set('_replyto', phone || 'no-reply');
          status && (status.textContent = 'Отправка...');
          fetch(action, {method:'POST', body:fd, headers:{'Accept':'application/json'}})
            .then(function(response){
              if(response.ok){
                status && (status.textContent = 'Спасибо! Ваша заявка отправлена.');
                form.reset();
              } else {
                return response.json().then(function(data){
                  throw new Error((data && data.error) ? data.error : 'Ошибка при отправке');
                }).catch(function(){ throw new Error('Ошибка при отправке'); });
              }
            })
            .catch(function(err){
              status && (status.textContent = 'Ошибка отправки: '+err.message+' (проверьте FORM_ID).');
            });
          return;
        }
      }catch(err){
        console.error(err);
      }

      // Fallback: open mail client with prefilled body
      var subject = encodeURIComponent('Заявка: доставка материалов');
      var body = encodeURIComponent('Имя: '+name+'\nТелефон: '+phone+'\nСообщение: '+message);
      window.location.href = 'mailto:office@minsk-pesok.by?subject='+subject+'&body='+body;
    });
  }
});
