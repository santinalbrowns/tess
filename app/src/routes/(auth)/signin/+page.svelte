<script lang="ts">
	import { createForm } from 'felte';
	import { validateSchema } from '@felte/validator-yup';
	import * as yup from 'yup';
	import reporter from '@felte/reporter-dom';
	import { signup } from '$lib/api';

    let errorMsg: any = undefined;

	const schema = yup.object({
		email: yup.string().email().required(),
		password: yup.string().required().min(6)
	});

	const { form } = createForm<yup.InferType<typeof schema>>({
		extend: reporter(),
		onSubmit: async ({email, password}) => {

            await signup(email, password);

        },
        onError: (error) => {
            console.log("FRONT: ", error);

            errorMsg = error;
        },
		validate: (values) => validateSchema(schema)(values)
	});
</script>

{#if !errorMsg}
    <span>{errorMsg}</span>
{/if}

<form use:form>
	<div class="">
		<label for="email">Email</label>
		<input type="email" aria-describedby="email-validation" name="email" value="asantikuseka@gmail.com" id="email" placeholder="enter email..." />
        <div id="email-validation" data-felte-reporter-dom-for="email" aria-live="polite" />
	</div>

	<div class="">
		<label for="password">Password</label>
		<input type="password" name="password" id="password" value="pass1234" placeholder="enter password..." />
        <div id="email-validation" data-felte-reporter-dom-for="password" aria-live="polite" />
	</div>

	<button>Sign In</button>

    <a href="/signup">Sign up</a>
</form>